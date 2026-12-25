<?php

use App\Models\Flat;
use App\Models\Tenant;
use App\Models\User;
use Database\Seeders\ClientUttaraPropertySeeder;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;

test('the last active admin cannot delete their own account', function () {
    $admin = User::factory()->admin()->create();
    User::factory()->admin()->inactive()->create();

    $this->actingAs($admin)->delete('/settings/profile', ['password' => 'password'])->assertSessionHasErrors('password');

    $this->assertAuthenticated();
    expect($admin->fresh())->not->toBeNull();
});

test('an admin can delete their account while another active admin remains', function () {
    $admin = User::factory()->admin()->create();
    User::factory()->admin()->create();

    $this->actingAs($admin)->delete('/settings/profile', ['password' => 'password'])->assertRedirect('/');

    expect($admin->fresh())->toBeNull();
});

test('demo accounts never get a password published in the repository', function () {
    $this->seed(DatabaseSeeder::class);

    foreach (User::all() as $user) {
        expect(Hash::check('password123', $user->password))->toBeFalse()
            ->and(Hash::check('tenant123', $user->password))->toBeFalse();
    }
});

test('demo accounts use the configured demo password when one is set', function () {
    config(['app.demo_password' => 'my-local-demo-pass']);

    $this->seed(DatabaseSeeder::class);

    expect(Hash::check('my-local-demo-pass', User::firstWhere('email', 'admin@rental.com')->password))->toBeTrue();
});

test('seeding in production creates roles but no demo users or data', function () {
    $this->app->detectEnvironment(fn () => 'production');

    (new DatabaseSeeder)->setContainer($this->app)->__invoke();

    expect(User::count())->toBe(0)
        ->and(Flat::count())->toBe(0)
        ->and(Role::pluck('name')->sort()->values()->all())->toBe(['admin', 'manager', 'tenant'])
        ->and(Role::findByName('manager')->hasPermissionTo('view payments'))->toBeTrue();
});

test('re-seeding keeps permissions an admin has customised', function () {
    $this->seed(DatabaseSeeder::class);
    Role::findByName('manager')->revokePermissionTo('view reports');

    $this->seed(DatabaseSeeder::class);

    expect(Role::findByName('manager')->hasPermissionTo('view reports'))->toBeFalse();
});

test('admin:create makes an admin who can sign in', function () {
    $this->artisan('admin:create', ['--name' => 'Owner', '--email' => 'owner@example.com'])
        ->expectsQuestion('Password (at least 12 characters)', 'a-long-secret-pass')
        ->expectsQuestion('Confirm password', 'a-long-secret-pass')
        ->assertSuccessful();

    $this->post('/login', ['email' => 'owner@example.com', 'password' => 'a-long-secret-pass'])->assertRedirect('/dashboard');
    $this->get('/admin/users')->assertOk();
});

test('admin:create refuses a short password or an email already in use', function () {
    User::factory()->create(['email' => 'taken@example.com']);

    $this->artisan('admin:create', ['--name' => 'Owner', '--email' => 'owner@example.com'])
        ->expectsQuestion('Password (at least 12 characters)', 'short')
        ->expectsQuestion('Confirm password', 'short')
        ->assertFailed();
    $this->artisan('admin:create', ['--name' => 'Owner', '--email' => 'taken@example.com'])
        ->expectsQuestion('Password (at least 12 characters)', 'a-long-secret-pass')
        ->expectsQuestion('Confirm password', 'a-long-secret-pass')
        ->assertFailed();

    expect(User::count())->toBe(1);
});

test('client data is imported from the private file, and nothing happens without it', function () {
    Storage::fake('local');
    $this->seed(ClientUttaraPropertySeeder::class);
    expect(Tenant::count())->toBe(0);

    Storage::disk('local')->put('client-units.json', json_encode([[
        'serial' => 1, 'flat_number' => '1', 'floor' => '1st Floor', 'tenant_name' => 'Sample Tenant',
        'phone' => '+8801700000001', 'email' => 'sample@example.com', 'occupation_date' => '2024-09-01',
        'monthly_rent' => 16000, 'water_bill' => 1100, 'service_charge' => 3500, 'gas_type' => 'prepaid',
        'electricity_type' => 'prepaid', 'other_charges' => 0, 'other_description' => null, 'total' => 20600,
    ]]));
    $this->seed(ClientUttaraPropertySeeder::class);

    expect(Tenant::sole()->name)->toBe('Sample Tenant');
});
