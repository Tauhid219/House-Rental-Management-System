<?php

use App\Models\AuditLog;
use App\Models\RentInvoice;
use App\Models\User;
use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

beforeEach(fn () => Carbon::setTestNow('2026-10-01 06:00'));

test('the command bills every active lease for the current month', function () {
    advanceLease(0, 'B-1')->update(['default_water_bill' => 1100, 'default_service_charge' => 2000, 'default_internet_bill' => 500, 'default_guard_bill' => 300]);
    advanceLease(0, 'B-2');
    advanceLease(0, 'B-3', 'closed');

    $this->artisan('invoices:generate-monthly')->assertSuccessful();

    $invoice = RentInvoice::orderBy('id')->first();
    expect(RentInvoice::count())->toBe(2)
        ->and($invoice->invoice_no)->toBe('INV-202610-0001')
        ->and($invoice->billing_month)->toBe('2026-10')
        ->and($invoice->due_date->toDateString())->toBe('2026-10-07')
        ->and((float) $invoice->total_payable)->toBe(19900.0)
        ->and($invoice->status)->toBe('unpaid')
        ->and(AuditLog::where('subject_type', 'RentInvoice')->whereNull('user_id')->count())->toBe(2);
});

test('running the command again adds nothing and changes nothing', function () {
    advanceLease();
    $this->artisan('invoices:generate-monthly')->assertSuccessful();
    RentInvoice::sole()->update(['paid_amount' => 5000, 'status' => 'partially_paid']);

    $this->artisan('invoices:generate-monthly')->assertSuccessful();

    expect((float) RentInvoice::sole()->paid_amount)->toBe(5000.0);
});

test('a lease is billed from the month it starts', function () {
    advanceLease(0, 'B-1')->update(['start_date' => '2026-10-31']);
    advanceLease(0, 'B-2')->update(['start_date' => '2026-11-01']);

    $this->artisan('invoices:generate-monthly')->assertSuccessful();

    expect(RentInvoice::sole()->lease->flat->flat_number)->toBe('B-1');
});

test('an active lease past its end date is still billed', function () {
    advanceLease()->update(['end_date' => '2026-08-31']);

    $this->artisan('invoices:generate-monthly')->assertSuccessful();

    expect(RentInvoice::count())->toBe(1);
});

test('a lease with a metered utility is left for a manual invoice and logged', function (string $field) {
    Log::spy();
    advanceLease(0, 'B-1');
    advanceLease(0, 'B-2')->update([$field => 'billed']);

    $this->artisan('invoices:generate-monthly')->expectsOutputToContain('B-2')->assertSuccessful();

    expect(RentInvoice::sole()->lease->flat->flat_number)->toBe('B-1');
    Log::shouldHaveReceived('info')->once()->withArgs(fn (string $message, array $context) => $context['created'] === 1 && $context['metered'] === ['B-2']);
})->with(['default_gas_type', 'default_electricity_type']);

test('a metered lease that already has its invoice is not reported', function () {
    $lease = advanceLease(0, 'B-2');
    $this->artisan('invoices:generate-monthly');
    $lease->update(['default_gas_type' => 'billed']);

    $this->artisan('invoices:generate-monthly')->doesntExpectOutputToContain('B-2')->assertSuccessful();
});

test('the command succeeds when there is nothing to bill', function () {
    $this->artisan('invoices:generate-monthly')->assertSuccessful();

    expect(RentInvoice::count())->toBe(0);
});

test('the batch button skips the same leases and names the metered flats', function () {
    advanceLease(0, 'B-1');
    advanceLease(0, 'B-2')->update(['default_gas_type' => 'billed']);
    advanceLease(0, 'B-3')->update(['start_date' => '2026-11-01']);
    $this->actingAs(User::factory()->admin()->create());
    $form = ['billing_month' => '2026-10', 'due_date' => '2026-10-07'];

    $this->post('/admin/invoices/batch', $form)->assertSessionHas('success', fn (string $message) => str_contains($message, 'B-2') && ! str_contains($message, 'B-3'));
    $this->post('/admin/invoices/batch', $form)->assertSessionHas('error', fn (string $message) => str_contains($message, 'B-2'));

    expect(RentInvoice::sole()->lease->flat->flat_number)->toBe('B-1');
});

test('the batch button charges each lease its own service charge, whatever the form sends', function () {
    advanceLease(0, 'B-1')->update(['default_service_charge' => 2000]);
    advanceLease(0, 'B-2')->update(['default_service_charge' => 4500]);

    $this->actingAs(User::factory()->admin()->create())->post('/admin/invoices/batch', [
        'billing_month' => '2026-10', 'due_date' => '2026-10-07', 'utility_charges' => 3000, 'service_charge' => 3000, 'other_charges' => 500,
    ])->assertSessionHas('success');

    $bills = RentInvoice::with('lease.flat')->get()->keyBy('lease.flat.flat_number');
    expect((float) $bills['B-1']->service_charge)->toBe(2000.0)
        ->and((float) $bills['B-1']->total_payable)->toBe(18500.0)
        ->and((float) $bills['B-2']->service_charge)->toBe(4500.0)
        ->and((float) $bills['B-2']->total_payable)->toBe(21000.0);
});

test('the command is scheduled for 6 am on the 1st, Bangladesh time', function () {
    $event = collect(app(Schedule::class)->events())->sole(fn (Event $event) => str_contains($event->command ?? '', 'invoices:generate-monthly'));

    expect($event->expression)->toBe('0 6 1 * *')
        ->and((string) $event->timezone)->toBe('Asia/Dhaka');
});
