<?php

use App\Models\User;
use App\Support\PortalAccess;
use NotificationChannels\WebPush\PushSubscription;

/*
| A tenant's phone or browser turns push on and off
*/

beforeEach(function () {
    config(['webpush.vapid.public_key' => 'public', 'webpush.vapid.private_key' => 'private']);
    $this->user = portalUser();
    $this->actingAs($this->user);
});

test('a device turns push on once and off again', function () {
    $this->postJson('/my/push', pushDevice())->assertNoContent();
    $this->postJson('/my/push', pushDevice())->assertNoContent();

    $device = $this->user->pushSubscriptions()->sole();
    expect($device->endpoint)->toBe(pushDevice()['endpoint'])
        ->and($device->public_key)->toBe(pushDevice()['p256dh'])
        ->and($device->auth_token)->toBe(pushDevice()['auth'])
        ->and($device->content_encoding->value)->toBe('aes128gcm');

    $this->deleteJson('/my/push', ['endpoint' => $device->endpoint])->assertNoContent();
    expect(PushSubscription::count())->toBe(0);
});

test('addresses of the known push services are accepted', function (string $endpoint) {
    $this->postJson('/my/push', ['endpoint' => $endpoint] + pushDevice())->assertNoContent();
})->with([
    'https://fcm.googleapis.com/fcm/send/abc:DEF_-123',
    'https://updates.push.services.mozilla.com/wpush/v2/abc',
    'https://web.push.apple.com/QABC',
    'https://wns2-par02p.notify.windows.com/w/?token=BQYAAAB%2fabc%3d',
]);

test('any other address is refused', function (mixed $endpoint) {
    $this->postJson('/my/push', ['endpoint' => $endpoint] + pushDevice())->assertUnprocessable()->assertJsonValidationErrors('endpoint');

    expect(PushSubscription::count())->toBe(0);
})->with([
    'plain http' => 'http://fcm.googleapis.com/fcm/send/abc',
    'unknown host' => 'https://example.com/abc',
    'own network' => 'https://127.0.0.1/abc',
    'look-alike ending' => 'https://fcm.googleapis.com.evil.test/abc',
    'look-alike beginning' => 'https://evilnotify.windows.com/abc',
    'user part' => 'https://fcm.googleapis.com@evil.test/abc',
    'port' => 'https://fcm.googleapis.com:8443/abc',
    'backslash' => 'https://evil.test\\.notify.windows.com/abc',
    'line break' => "https://fcm.googleapis.com/abc\ndef",
    'too long' => 'https://fcm.googleapis.com/'.str_repeat('a', 1024),
    'no address' => null,
    'a list' => [['https://fcm.googleapis.com/abc']],
]);

test('damaged keys are refused', function (array $keys, string $field) {
    $this->postJson('/my/push', $keys + pushDevice())->assertUnprocessable()->assertJsonValidationErrors($field);
})->with([
    [['p256dh' => 'short'], 'p256dh'],
    [['p256dh' => rtrim(strtr(base64_encode(str_repeat('a', 65)), '+/', '-_'), '=')], 'p256dh'], // not an uncompressed point
    [['p256dh' => null], 'p256dh'],
    [['auth' => 'short'], 'auth'],
    [['auth' => str_repeat('*', 22)], 'auth'],
]);

test('a device tells whether the server knows it, for its own tenant only', function () {
    $check = fn () => $this->postJson('/my/push/check', ['endpoint' => pushDevice()['endpoint']])->assertOk()->json('known');
    expect($check())->toBeFalse();

    $this->postJson('/my/push', pushDevice());
    expect($check())->toBeTrue();

    $other = portalUser('01722000000', 'B-2');
    $this->flushSession(); // another person logs in
    $this->actingAs($other);
    expect($check())->toBeFalse();
    $this->deleteJson('/my/push', ['endpoint' => pushDevice()['endpoint']])->assertNoContent();
    expect($this->user->pushSubscriptions()->count())->toBe(1);
});

test('a phone taken over by another tenant no longer belongs to the first', function () {
    $this->postJson('/my/push', pushDevice());
    $other = portalUser('01722000000', 'B-2');

    $this->flushSession();
    $this->actingAs($other)->postJson('/my/push', pushDevice())->assertNoContent();

    expect($this->user->pushSubscriptions()->count())->toBe(0)->and($other->pushSubscriptions()->count())->toBe(1);
});

test('a tenant keeps the ten newest devices', function () {
    foreach (range(1, 11) as $number) {
        $this->postJson('/my/push', pushDevice((string) $number))->assertNoContent();
    }

    $endpoints = $this->user->pushSubscriptions()->pluck('endpoint');
    expect($endpoints)->toHaveCount(10)
        ->and($endpoints)->not->toContain(pushDevice('1')['endpoint'])->toContain(pushDevice('11')['endpoint']);
});

test('logging out ends push on that device only', function () {
    $this->postJson('/my/push', pushDevice('here'));
    $this->postJson('/my/push', pushDevice('elsewhere'));

    $this->post('/my/logout', ['endpoint' => pushDevice('here')['endpoint']])->assertRedirect('/my/login');

    expect($this->user->pushSubscriptions()->pluck('endpoint')->all())->toBe([pushDevice('elsewhere')['endpoint']]);
});

test('logging out works without a device or with nonsense', function (mixed $endpoint) {
    $this->post('/my/logout', ['endpoint' => $endpoint])->assertRedirect('/my/login');

    $this->assertGuest();
})->with([null, 'nonsense', [['a']]]);

test('turning access off or resetting the password ends push on all devices', function (string $action) {
    $this->postJson('/my/push', pushDevice('1'));
    $this->postJson('/my/push', pushDevice('2'));

    PortalAccess::{$action}($this->user->tenant);

    expect(PushSubscription::count())->toBe(0);
})->with(['turnOff', 'turnOn']);

test('changing the password ends push on the other devices', function () {
    $this->postJson('/my/push', pushDevice('here'));
    $this->postJson('/my/push', pushDevice('elsewhere'));

    $this->put('/my/password', [
        'current_password' => 'secret-pass', 'password' => 'my-new-pass', 'password_confirmation' => 'my-new-pass',
        'endpoint' => pushDevice('here')['endpoint'],
    ])->assertSessionHasNoErrors();

    expect($this->user->pushSubscriptions()->pluck('endpoint')->all())->toBe([pushDevice('here')['endpoint']]);
});

test('deleting the tenant deletes their devices', function () {
    $this->postJson('/my/push', pushDevice());

    $this->actingAs(User::factory()->admin()->create());
    $this->user->tenant->leases()->delete();
    $this->user->tenant->delete();

    expect(PushSubscription::count())->toBe(0);
});

test('pages offer push only when the server has keys', function () {
    expect(pageProps('/my')['pushKey'])->toBe('public')->and(pageProps('/my/account')['pushKey'])->toBe('public');

    config(['webpush.vapid.private_key' => null]);

    expect(pageProps('/my')['pushKey'])->toBeNull()->and(pageProps('/my/account')['pushKey'])->toBeNull();
    $this->postJson('/my/push', pushDevice())->assertNotFound();
});

test('staff cannot subscribe', function () {
    $this->actingAs(User::factory()->admin()->create())->postJson('/my/push', pushDevice())->assertRedirect('/dashboard');

    expect(PushSubscription::count())->toBe(0);
});

test('the service worker shows and opens notices and stores nothing', function () {
    $worker = file_get_contents(public_path('portal-sw.js'));

    expect($worker)->toContain('showNotification')->toContain('/my/notices')->not->toContain("'fetch'")->not->toContain('caches');
});
