<?php

use App\Models\Lease;
use App\Models\Notice;
use App\Models\Reminder;
use App\Models\RentInvoice;
use App\Models\User;
use App\Support\PortalAccess;
use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Carbon;

/*
| Automatic reminders about unpaid bills and ending leases, as notices in the tenant portal
*/

function reminderBill(Lease $lease, string $due = '2026-12-07', array $overrides = []): RentInvoice
{
    return RentInvoice::create($overrides + [
        'invoice_no' => 'INV-'.fake()->unique()->numberBetween(1, 99999), 'lease_id' => $lease->id, 'tenant_id' => $lease->tenant_id,
        'billing_month' => substr($due, 0, 7), 'rent_amount' => 16000, 'total_payable' => 16000, 'paid_amount' => 0,
        'due_date' => $due, 'status' => 'unpaid',
    ]);
}

function remindOn(string $date): void
{
    Carbon::setTestNow("{$date} 10:00");
    test()->artisan('reminders:send')->assertSuccessful();
}

/** @return list<string> */
function sentKeys(): array
{
    return Reminder::orderBy('id')->pluck('key')->all();
}

/** @return list<string> the keys of the reminders the tenant sees now */
function shownKeys(User $user): array
{
    return Notice::visibleTo($user->tenant->fresh())->with('reminder')->orderBy('id')->get()->pluck('reminder.key')->all();
}

beforeEach(function () {
    Carbon::setTestNow('2026-11-01 10:00');
    $this->user = portalUser();
    $this->lease = $this->user->tenant->activeLease;
});

test('a bill reminder is sent within its range of days', function (string $today, ?string $stage) {
    $bill = reminderBill($this->lease);

    remindOn($today);

    expect(sentKeys())->toBe($stage ? ["bill:{$bill->id}:{$stage}"] : []);
})->with([
    ['2026-12-04', null],
    ['2026-12-05', 'before'],
    ['2026-12-07', 'before'],
    ['2026-12-08', null],
    ['2026-12-09', null],
    ['2026-12-10', 'first'],
    ['2026-12-16', 'first'],
    ['2026-12-17', 'second'],
    ['2026-12-23', 'second'],
    ['2026-12-24', null],
]);

test('a lease reminder is sent within its range of days', function (string $today, ?string $stage) {
    $this->lease->update(['end_date' => '2027-06-30']);

    remindOn($today);

    expect(sentKeys())->toBe($stage ? ["lease:{$this->lease->id}:2027-06-30:{$stage}"] : []);
})->with([
    ['2027-04-30', null],
    ['2027-05-01', 'first'],
    ['2027-05-30', 'first'],
    ['2027-05-31', 'second'],
    ['2027-06-30', 'second'],
    ['2027-07-01', null],
]);

test('each reminder is sent once and only the latest one is shown', function () {
    $bill = reminderBill($this->lease);

    foreach (['2026-12-05', '2026-12-05', '2026-12-06', '2026-12-10', '2026-12-12', '2026-12-17', '2026-12-18'] as $day) {
        remindOn($day);
    }

    expect(sentKeys())->toBe(["bill:{$bill->id}:before", "bill:{$bill->id}:first", "bill:{$bill->id}:second"])
        ->and(Notice::count())->toBe(3)
        ->and(shownKeys($this->user))->toBe(["bill:{$bill->id}:second"])
        ->and(Notice::unreadBy($this->user->tenant)->count())->toBe(1);
});

test('two unpaid bills have a reminder each', function () {
    $november = reminderBill($this->lease, '2026-12-01', ['billing_month' => '2026-11']);
    $december = reminderBill($this->lease, '2026-12-07');

    remindOn('2026-12-05');

    expect(shownKeys($this->user))->toBe(["bill:{$november->id}:first", "bill:{$december->id}:before"]);
});

test('a paid bill gets no reminder, a partly paid one does', function () {
    reminderBill($this->lease, '2026-12-07', ['paid_amount' => 16000, 'status' => 'paid']);
    $partly = reminderBill($this->lease, '2026-12-08', ['paid_amount' => 100, 'status' => 'partially_paid', 'billing_month' => '2026-11']);

    remindOn('2026-12-07');

    expect(sentKeys())->toBe(["bill:{$partly->id}:before"]);
});

test('paying takes the reminder away and voiding the payment brings it back', function () {
    $bill = reminderBill($this->lease);
    remindOn('2026-12-10');
    $admin = User::factory()->admin()->create();
    $pay = fn (int $amount) => $this->actingAs($admin)->post('/admin/payments', [
        'invoice_id' => $bill->id, 'amount_paid' => $amount, 'payment_method' => 'cash', 'payment_date' => '2026-12-10',
    ])->assertSessionHasNoErrors();

    $pay(6000);
    expect(shownKeys($this->user))->toHaveCount(1);

    $pay(10000);
    expect(shownKeys($this->user))->toBe([])
        ->and(Notice::unreadBy($this->user->tenant)->count())->toBe(0);

    $this->post("/admin/payments/{$bill->payments()->latest('id')->first()->id}/void", ['void_reason' => 'Wrong bill'])->assertSessionHasNoErrors();
    expect(shownKeys($this->user))->toHaveCount(1);
});

test('the reminder of a deleted bill does not stay behind', function () {
    $bill = reminderBill($this->lease);
    remindOn('2026-12-10');

    $bill->delete();

    expect(shownKeys($this->user))->toBe([]);
});

test('a reminder that staff delete is not sent again and the older one stays away', function () {
    reminderBill($this->lease);
    remindOn('2026-12-05');
    remindOn('2026-12-10');

    Notice::latest('id')->first()->delete();
    remindOn('2026-12-11');

    expect(sentKeys())->toHaveCount(2)->and(shownKeys($this->user))->toBe([]);
});

test('a renewed lease drops its reminder and gets new ones for the new end date', function () {
    $this->lease->update(['end_date' => '2027-06-30']);
    remindOn('2027-05-01');
    expect(shownKeys($this->user))->toHaveCount(1);

    $this->lease->update(['end_date' => '2028-06-30']);
    expect(shownKeys($this->user))->toBe([]);

    remindOn('2028-05-10');
    expect(shownKeys($this->user))->toBe(["lease:{$this->lease->id}:2028-06-30:first"]);
});

test('closed and open-ended leases get no reminder, and closing takes it away', function () {
    remindOn('2027-05-01');
    expect(sentKeys())->toBe([]);

    $this->lease->update(['end_date' => '2027-06-30']);
    remindOn('2027-05-01');
    $this->lease->update(['status' => 'closed']);
    expect(shownKeys($this->user))->toBe([]);

    remindOn('2027-05-31');
    expect(sentKeys())->toHaveCount(1);
});

test('a tenant without portal access gets the reminder once access is on', function () {
    reminderBill($this->lease);
    PortalAccess::turnOff($this->user->tenant);
    $other = advanceLease(0, 'B-2'); // never had access
    reminderBill($other);

    remindOn('2026-12-10');
    expect(sentKeys())->toBe([]);

    PortalAccess::turnOn($this->user->tenant->fresh());
    remindOn('2026-12-11');
    expect(sentKeys())->toHaveCount(1);
});

test('a reminder reaches only its own tenant', function () {
    $other = portalUser('01722000000', 'B-2');
    reminderBill($this->lease);

    remindOn('2026-12-10');

    expect(shownKeys($this->user))->toHaveCount(1)->and(shownKeys($other))->toBe([]);
});

test('the texts are in Bangla, name the month and dates, and give no amount', function () {
    reminderBill($this->lease);
    $this->lease->update(['end_date' => '2027-01-31']);

    remindOn('2026-12-10');

    [$bill, $lease] = Notice::orderBy('id')->get()->all();
    expect($bill->title)->toBe('বিলের রিমাইন্ডার')
        ->and($bill->body)->toContain('ডিসেম্বর ২০২৬')->toContain('৭ ডিসেম্বর ২০২৬')->not->toContain('16')->not->toContain('১৬')
        ->and($lease->title)->toBe('চুক্তির মেয়াদের রিমাইন্ডার')
        ->and($lease->body)->toContain('B-1')->toContain('৩১ জানুয়ারি ২০২৭')
        ->and($bill->created_by_user_id)->toBeNull();
});

test('reminders are scheduled for 10 am every day, Bangladesh time', function () {
    $event = collect(app(Schedule::class)->events())->sole(fn (Event $event) => str_contains($event->command ?? '', 'reminders:send'));

    expect($event->expression)->toBe('0 10 * * *')->and((string) $event->timezone)->toBe('Asia/Dhaka');
});
