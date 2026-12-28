<?php

use App\Models\Flat;
use App\Models\Lease;
use App\Models\Tenant;
use App\Models\User;
use App\Support\PortalAccess;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind a different classes or traits.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

/*
|--------------------------------------------------------------------------
| Expectations
|--------------------------------------------------------------------------
|
| When you're writing tests, you often need to check that values meet certain conditions. The
| "expect()" function gives you access to a set of "expectations" methods that you can use
| to assert different things. Of course, you may extend the Expectation API at any time.
|
*/

expect()->extend('toBeOne', function () {
    return $this->toBe(1);
});

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-the-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

function something()
{
    // ..
}

function advanceLease(float $advance = 30000, string $number = 'B-1', string $status = 'active'): Lease
{
    $flat = Flat::create([
        'flat_number' => $number, 'floor' => '1st', 'size_sqft' => 900, 'bedrooms' => 2,
        'bathrooms' => 2, 'rent_cost' => 16000, 'status' => $status === 'active' ? 'occupied' : 'vacant',
    ]);
    $tenant = Tenant::create(['name' => "Tenant {$number}", 'nid_passport' => $number, 'phone' => '017', 'status' => 'active']);

    return Lease::create([
        'tenant_id' => $tenant->id, 'flat_id' => $flat->id, 'start_date' => '2026-01-01',
        'agreed_monthly_rent' => 16000, 'advance_paid' => $advance, 'status' => $status,
    ]);
}

/** A staff member who holds only these permissions. */
function staffWith(string ...$permissions): User
{
    $role = Role::findOrCreate('caretaker', 'web');
    foreach ($permissions as $permission) {
        Permission::findOrCreate($permission, 'web');
    }
    $role->syncPermissions($permissions);

    return User::factory()->create(['role' => 'caretaker']);
}

function pageProps(string $uri): array
{
    return test()->get($uri)->assertOk()->viewData('page')['props'];
}

/** A tenant whose portal access is on, with the password "secret-pass" already chosen. */
function portalUser(string $phone = '01711000000', string $flat = 'B-1'): User
{
    $tenant = advanceLease(0, $flat)->tenant;
    $tenant->update(['phone' => $phone]);
    PortalAccess::turnOn($tenant);

    $user = $tenant->fresh()->user;
    $user->forceFill(['password' => 'secret-pass', 'must_change_password' => false])->save();

    return $user->fresh();
}

/** What a browser hands in to receive push. @return array{endpoint: string, p256dh: string, auth: string} */
function pushDevice(string $id = 'phone'): array
{
    $encode = fn (string $bytes) => rtrim(strtr(base64_encode($bytes), '+/', '-_'), '=');

    return [
        'endpoint' => "https://fcm.googleapis.com/fcm/send/{$id}",
        'p256dh' => $encode("\x04".str_repeat('k', 64)),
        'auth' => $encode(str_repeat('a', 16)),
    ];
}
