<?php

use App\Models\User;
use Illuminate\Support\Carbon;
use Spatie\Permission\Models\Role;

test('guests are redirected to the login page', function () {
    $this->get('/dashboard')->assertRedirect('/login');
});

test('authenticated users can visit the dashboard', function () {
    $this->actingAs($user = User::factory()->create());

    $this->get('/dashboard')->assertOk();
});

test('the dashboard lists active leases that end within 60 days or have already passed their end', function () {
    Carbon::setTestNow('2026-12-26 10:00');
    $lease = fn (string $flat, ?string $end, string $status = 'active') => tap(advanceLease(0, $flat, $status))->update(['end_date' => $end]);
    $soon = $lease('B-1', '2027-02-24');
    $lease('B-2', '2027-02-25');
    $passed = $lease('B-3', '2026-12-20');
    $lease('B-4', null);
    $lease('B-5', '2027-01-10', 'closed');

    $this->actingAs(User::factory()->admin()->create());

    expect(pageProps('/dashboard')['endingLeases'])->toEqual([
        ['id' => $passed->id, 'flat' => 'B-3', 'tenant' => 'Tenant B-3', 'end_date' => '2026-12-20', 'days_left' => -6],
        ['id' => $soon->id, 'flat' => 'B-1', 'tenant' => 'Tenant B-1', 'end_date' => '2027-02-24', 'days_left' => 60],
    ]);
});

test('ending leases are withheld from staff who may not view leases', function () {
    advanceLease()->update(['end_date' => now()->addDays(5)->toDateString()]);
    Role::findOrCreate('reader', 'web')->syncPermissions([]);

    $this->actingAs(User::factory()->create(['role' => 'reader']));

    expect(pageProps('/dashboard')['endingLeases'])->toBe([]);
});
