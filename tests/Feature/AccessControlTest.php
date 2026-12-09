<?php

use App\Models\User;

test('public self-registration is disabled', function () {
    $this->get('/register')->assertNotFound();
    $this->post('/register', [
        'name' => 'Intruder',
        'email' => 'intruder@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertNotFound();

    $this->assertGuest();
    $this->assertDatabaseMissing('users', ['email' => 'intruder@example.com']);
});

test('tenant accounts cannot log in to the management portal', function () {
    $tenant = User::factory()->tenant()->create();

    $this->post('/login', ['email' => $tenant->email, 'password' => 'password'])
        ->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('deactivated accounts cannot log in', function () {
    $manager = User::factory()->inactive()->create();

    $this->post('/login', ['email' => $manager->email, 'password' => 'password'])
        ->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('a tenant session is forbidden from every management area', function (string $uri) {
    $this->actingAs(User::factory()->tenant()->create())
        ->get($uri)
        ->assertForbidden();
})->with([
    '/dashboard',
    '/admin/flats',
    '/admin/tenants',
    '/admin/invoices',
    '/admin/payments',
    '/admin/reports',
    '/settings/profile',
]);

test('a tenant session cannot write financial data', function () {
    $this->actingAs(User::factory()->tenant()->create())
        ->post('/admin/invoices/batch', ['billing_month' => '2026-09', 'due_date' => '2026-09-07'])
        ->assertForbidden();
});

test('a user deactivated mid-session is logged out on the next request', function () {
    $manager = User::factory()->create();
    $this->actingAs($manager)->get('/dashboard')->assertOk();

    $manager->update(['status' => 'inactive']);

    $this->get('/admin/flats')->assertRedirect(route('login'));
    $this->assertGuest();
});

test('managers and custom staff roles can use the portal', function (string $role) {
    $this->actingAs(User::factory()->create(['role' => $role]))
        ->get('/admin/flats')
        ->assertOk();
})->with(['admin', 'manager', 'supervisor']);

test('managers still cannot reach admin-only user management', function () {
    $this->actingAs(User::factory()->create())
        ->get('/admin/users')
        ->assertForbidden();
});
