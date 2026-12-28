<?php

use App\Models\Payment;
use App\Models\User;

/*
| HTTPS, response headers, staff passwords and sessions
*/

test('plain http is sent to https before a session cookie is set, once the site is on https', function () {
    config(['app.force_https' => true]);

    $response = $this->get('http://localhost/login?a=1');

    $response->assertStatus(301)->assertRedirect('https://localhost/login?a=1');
    expect($response->headers->getCookies())->toBe([]);
    $this->get('https://localhost/login')->assertOk()->assertHeader('Strict-Transport-Security');
});

test('plain http keeps working where https is not in use', function () {
    config(['app.force_https' => false]);

    $this->get('http://localhost/login')->assertOk()->assertHeaderMissing('Strict-Transport-Security');
});

test('pages carry security headers, and their inline scripts carry the nonce', function (string $page) {
    $response = $this->get($page)
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    $policy = $response->headers->get('Content-Security-Policy');

    expect($policy)->toContain("frame-ancestors 'self'")->toContain('https://fonts.bunny.net');
    preg_match("/script-src 'self' 'nonce-([^']+)'/", $policy, $nonce);
    expect($nonce)->toHaveCount(2);

    preg_match_all('/<script\b[^>]*>/', $response->getContent(), $scripts);
    expect($scripts[0])->not->toBeEmpty()->each->toContain('nonce="'.$nonce[1].'"');
})->with(['/', '/login', '/my/login']);

test('changing the password ends the other sessions of a staff member', function (string $url) {
    $user = User::factory()->create();
    $token = $user->remember_token;
    $other = ['password_hash_web' => $user->getAuthPassword()];

    $this->actingAs($user)->withSession($other)->put($url, [
        'current_password' => 'password', 'password' => 'a-new-long-password', 'password_confirmation' => 'a-new-long-password',
    ])->assertSessionHasNoErrors();

    expect($user->fresh()->remember_token)->not->toBe($token);
    $this->get('/dashboard')->assertOk(); // the session that changed it stays

    foreach (['/dashboard', '/settings/profile'] as $page) {
        $this->actingAs($user->fresh())->withSession($other)->get($page)->assertRedirect('/login');
        $this->assertGuest();
    }
})->with(['/admin/profile/password', '/settings/password']);

test('a staff password needs 12 characters wherever it is set', function () {
    $admin = User::factory()->admin()->create();
    $short = ['password' => 'elevenchars', 'password_confirmation' => 'elevenchars'];

    $this->actingAs($admin);
    $this->put('/settings/password', ['current_password' => 'password'] + $short)->assertSessionHasErrors('password');
    $this->put('/admin/profile/password', ['current_password' => 'password'] + $short)->assertSessionHasErrors('password');
    $this->post('/admin/users', ['name' => 'New', 'email' => 'new@example.com', 'role' => 'manager', 'status' => 'active'] + $short)
        ->assertSessionHasErrors('password');

    expect(User::count())->toBe(1);
});

test('staff login stops guessing at one account from many addresses', function () {
    $user = User::factory()->create();

    foreach (range(1, 30) as $i) {
        $this->withServerVariables(['REMOTE_ADDR' => "10.0.0.{$i}"])->post('/login', ['email' => $user->email, 'password' => 'wrong']);
    }
    $this->withServerVariables(['REMOTE_ADDR' => '10.0.1.1'])
        ->post('/login', ['email' => $user->email, 'password' => 'password'])->assertSessionHasErrors('email');
    $this->assertGuest();

    $this->travel(61)->minutes();
    $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertRedirect('/dashboard');
});

test('password forms are rate limited', function (string $method, string $url, bool $loggedIn) {
    if ($loggedIn) {
        $this->actingAs(User::factory()->create());
    }

    foreach (range(1, 6) as $i) {
        expect($this->call($method, $url, ['email' => 'a@example.com', 'password' => 'x'])->status())->toBe(302);
    }
    $this->call($method, $url)->assertTooManyRequests();
})->with([
    ['POST', '/forgot-password', false],
    ['POST', '/reset-password', false],
    ['POST', '/confirm-password', true],
    ['PUT', '/settings/password', true],
    ['PUT', '/admin/profile/password', true],
]);

test('staff accounts are deactivated, never deleted, so records keep who received the money', function () {
    $admin = User::factory()->admin()->create();
    $clerk = User::factory()->create();
    $payment = Payment::create([
        'payment_no' => 'PAY-1', 'lease_id' => advanceLease()->id, 'amount_paid' => 100, 'payment_method' => 'cash',
        'payment_date' => '2026-12-01', 'received_by_user_id' => $clerk->id,
    ]);

    $this->actingAs($clerk)->delete('/settings/profile', ['password' => 'password'])->assertStatus(405);
    $this->actingAs($admin)->delete("/admin/users/{$clerk->id}")->assertNotFound();
    $this->patch("/admin/users/{$clerk->id}/status", ['status' => 'inactive'])->assertSessionHas('success');

    expect($payment->fresh()->received_by_user_id)->toBe($clerk->id)->and($clerk->fresh()->status)->toBe('inactive');
    $this->actingAs($clerk->fresh())->get('/dashboard')->assertRedirect('/login');
});
