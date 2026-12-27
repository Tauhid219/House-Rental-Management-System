<?php

use App\Models\Notice;
use App\Models\RentInvoice;
use App\Models\User;
use App\Notifications\NoticePublished;
use App\Support\NoticePush;
use App\Support\PortalAccess;
use GuzzleHttp\Psr7\Request;
use GuzzleHttp\Psr7\Response;
use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Minishlink\WebPush\MessageSentReport;
use NotificationChannels\WebPush\PushSubscription;
use NotificationChannels\WebPush\ReportHandler;
use NotificationChannels\WebPush\WebPushMessage;

/*
| Which notices are pushed, to whom, and what the lock screen shows
*/

function subscribed(User $user, string $id): User
{
    $device = pushDevice($id);
    $user->updatePushSubscription($device['endpoint'], $device['p256dh'], $device['auth'], 'aes128gcm');

    return $user;
}

beforeEach(function () {
    config(['webpush.vapid.public_key' => 'public', 'webpush.vapid.private_key' => 'private']);
    Carbon::setTestNow('2026-12-26 10:00');
    Notification::fake();
    $this->user = subscribed(portalUser(), 'one');
    $this->other = subscribed(portalUser('01722000000', 'B-2'), 'two');
    $this->silent = portalUser('01733000000', 'B-3'); // has not allowed push
    $this->admin = User::factory()->admin()->create();
});

test('a notice to everyone is pushed to all who allowed it', function () {
    $this->actingAs($this->admin)->post('/admin/notices', ['title' => 'Gas', 'body' => 'No gas'])->assertSessionHasNoErrors();

    Notification::assertSentTo([$this->user, $this->other], NoticePublished::class);
    Notification::assertNotSentTo($this->silent, NoticePublished::class);
    Notification::assertCount(2);
});

test('a personal notice is pushed to its tenant only', function () {
    $this->actingAs($this->admin)->post('/admin/notices', ['title' => 'Key', 'body' => 'Text', 'tenant_id' => $this->user->tenant->id]);

    Notification::assertSentTo($this->user, NoticePublished::class);
    Notification::assertCount(1);
});

test('a past tenant gets no push about a notice to everyone', function () {
    $this->other->tenant->update(['status' => 'past']);

    $this->actingAs($this->admin)->post('/admin/notices', ['title' => 'Gas', 'body' => 'No gas']);

    Notification::assertNotSentTo($this->other, NoticePublished::class);
    Notification::assertCount(1);
});

test('a reminder is pushed once, without an amount', function () {
    $lease = $this->user->tenant->activeLease;
    RentInvoice::create([
        'invoice_no' => 'INV-1', 'lease_id' => $lease->id, 'tenant_id' => $lease->tenant_id, 'billing_month' => '2026-12',
        'rent_amount' => 16000, 'total_payable' => 16000, 'due_date' => '2026-12-22', 'status' => 'unpaid',
    ]);

    $this->artisan('reminders:send');
    $this->artisan('reminders:send');

    Notification::assertSentTo($this->user, NoticePublished::class, function (NoticePublished $push) {
        $message = $push->toWebPush($this->user)->toArray();
        expect($message['title'])->toBe('বিলের রিমাইন্ডার')
            ->and(json_encode($message, JSON_UNESCAPED_UNICODE))->not->toContain('16')->not->toContain('১৬');

        return true;
    });
    Notification::assertCount(1);
});

test('the lock screen shows the title of a written notice but not its text', function () {
    $notice = Notice::create(['title' => 'Water is off', 'body' => 'Secret detail']);

    $message = (new NoticePublished($notice->id))->toWebPush($this->user);

    expect($message->toArray()['title'])->toBe('Water is off')
        ->and($message->toArray()['body'])->toBe('দেখতে চাপুন')
        ->and(json_encode($message->toArray()))->not->toContain('Secret')
        ->and($message->getOptions()['TTL'])->toBe(259200);
});

test('just before sending it is checked that the tenant may still see the notice', function (Closure $change, bool $sent) {
    $lease = $this->user->tenant->activeLease;
    $lease->update(['end_date' => '2027-01-31']);
    $this->artisan('reminders:send');
    $push = new NoticePublished(Notice::sole()->id);
    $change($this->user, $lease);

    expect($push->shouldSend($this->user->fresh(), 'webpush'))->toBe($sent);
})->with([
    'nothing changed' => [fn () => null, true],
    'reminder no longer applies' => [fn ($user, $lease) => $lease->update(['status' => 'closed']), false],
    'notice deleted' => [fn () => Notice::sole()->delete(), false],
    'access turned off' => [fn ($user) => PortalAccess::turnOff($user->tenant), false],
    'password reset' => [fn ($user) => PortalAccess::turnOn($user->tenant), false],
]);

test('without keys nothing is queued and the notice is still written', function () {
    config(['webpush.vapid.public_key' => null]);

    $this->actingAs($this->admin)->post('/admin/notices', ['title' => 'Gas', 'body' => 'No gas'])->assertSessionHas('success');

    Notification::assertNothingSent();
    expect(Notice::count())->toBe(1)->and(NoticePush::publicKey())->toBeNull();
});

test('a device the push service no longer knows is deleted, other failures are logged without the address', function () {
    Log::spy();
    $report = function (User $user, int $status) {
        $device = $user->pushSubscriptions()->sole();
        app(ReportHandler::class)->handleReport(new MessageSentReport(new Request('POST', $device->endpoint), new Response($status), false, "Failed for {$device->endpoint}"), $device, new WebPushMessage);
    };

    $report($this->user, 410);
    $report($this->other, 503);

    expect(PushSubscription::pluck('subscribable_id')->all())->toBe([$this->other->id]);
    Log::shouldHaveReceived('warning')->once()->withArgs(fn (string $message, array $context) => $context === ['service' => 'fcm.googleapis.com', 'status' => 503, 'reason' => 'Failed for [address]']);
});

test('redirects of a push service are not followed', function () {
    expect(config('webpush.client_options'))->toBe(['allow_redirects' => false, 'timeout' => 10]);
});

test('the scheduler empties the queue every minute', function () {
    $event = collect(app(Schedule::class)->events())->sole(fn (Event $event) => str_contains($event->command ?? '', 'queue:work'));

    expect($event->expression)->toBe('* * * * *')
        ->and($event->command)->toContain('--stop-when-empty')->toContain('--max-time=50')
        ->and($event->withoutOverlapping)->toBeTrue()
        ->and($event->expiresAt)->toBe(5);
});
