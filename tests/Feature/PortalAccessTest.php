<?php

use App\Models\AuditLog;
use App\Models\Tenant;
use App\Models\User;
use App\Support\PhoneNumber;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

/*
| Staff turn a tenant's portal access on and off
*/

function newTenant(string $phone = '01711000000', string $nid = 'N-1'): Tenant
{
    return Tenant::create(['name' => "Tenant {$nid}", 'nid_passport' => $nid, 'phone' => $phone, 'status' => 'active']);
}

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

test('phone numbers written in different ways are the same login', function (string $input, ?string $expected) {
    expect(PhoneNumber::normalize($input))->toBe($expected);
})->with([
    ['01711000000', '8801711000000'],
    ['+880 1711-000000', '8801711000000'],
    ['008801711000000', '8801711000000'],
    ['+880 01711 000000', '8801711000000'],
    ['০১৭১১০০০০০০', '8801711000000'],
    ['+44 20 7946 0958', '442079460958'],
    ['017', null],
    ['not a number', null],
    ['1234567890123456', null],
]);

test('turning access on creates an account and shows the temporary password once', function () {
    $tenant = newTenant();

    $response = $this->postJson("/admin/tenants/{$tenant->id}/portal-access")->assertOk();

    $password = $response->json('password');
    $user = $tenant->fresh()->user;
    expect($response->headers->get('Cache-Control'))->toContain('no-store')
        ->and($password)->toMatch('/^[a-z2-9]{10}$/')
        ->and(Hash::check($password, $user->password))->toBeTrue()
        ->and($user->login_phone)->toBe('8801711000000')
        ->and($user->email)->toBeNull()
        ->and($user->role)->toBe('tenant')
        ->and($user->hasRole('tenant'))->toBeTrue()
        ->and($user->must_change_password)->toBeTrue()
        ->and(json_encode(session()->all()))->not->toContain($password)
        ->and(AuditLog::all()->toJson())->not->toContain($password);

    $this->get("/admin/tenants/{$tenant->id}/portal-access")->assertOk()->assertDontSee($password);
});

test('resetting keeps the account and replaces the password', function () {
    $tenant = newTenant();
    $first = $this->postJson("/admin/tenants/{$tenant->id}/portal-access")->json('password');
    $user = $tenant->fresh()->user;
    $user->forceFill(['must_change_password' => false])->save();

    $second = $this->postJson("/admin/tenants/{$tenant->id}/portal-access")->json('password');

    expect($tenant->fresh()->user_id)->toBe($user->id)
        ->and(Hash::check($second, $user->fresh()->password))->toBeTrue()
        ->and(Hash::check($first, $user->fresh()->password))->toBeFalse()
        ->and($user->fresh()->must_change_password)->toBeTrue();
});

test('access can be turned off and on again', function () {
    $tenant = newTenant();
    $url = "/admin/tenants/{$tenant->id}/portal-access";
    $this->postJson($url);

    $this->delete($url)->assertSessionHas('success');
    expect($tenant->fresh()->user->hasPortalAccess())->toBeFalse();

    $this->postJson($url)->assertOk();
    expect($tenant->fresh()->user->hasPortalAccess())->toBeTrue();
});

test('an account linked earlier is reused, but a staff account is not', function () {
    $old = User::factory()->tenant()->create();
    $tenant = newTenant();
    $tenant->forceFill(['user_id' => $old->id])->save();
    $this->postJson("/admin/tenants/{$tenant->id}/portal-access")->assertOk();
    expect($tenant->fresh()->user_id)->toBe($old->id);

    $manager = User::factory()->create();
    $other = newTenant('01722000000', 'N-2');
    $other->forceFill(['user_id' => $manager->id])->save();
    $this->postJson("/admin/tenants/{$other->id}/portal-access")->assertUnprocessable();
    expect($manager->fresh()->login_phone)->toBeNull();
});

test('an unusable phone number is refused', function () {
    $tenant = newTenant('017');

    $this->postJson("/admin/tenants/{$tenant->id}/portal-access")->assertUnprocessable()->assertJsonValidationErrors('phone');

    expect($tenant->fresh()->user_id)->toBeNull();
});

test('a number in use blocks a second tenant until the first is turned off', function () {
    $first = newTenant();
    $second = newTenant('+880 1711 000000', 'N-2');
    $this->postJson("/admin/tenants/{$first->id}/portal-access")->assertOk();

    $this->postJson("/admin/tenants/{$second->id}/portal-access")->assertUnprocessable()->assertJsonValidationErrors('phone');

    $this->delete("/admin/tenants/{$first->id}/portal-access");
    $this->postJson("/admin/tenants/{$second->id}/portal-access")->assertOk();
    expect($first->fresh()->user->login_phone)->toBeNull()
        ->and($second->fresh()->user->login_phone)->toBe('8801711000000');
});

function tenantForm(Tenant $tenant, string $phone): array
{
    return ['name' => $tenant->name, 'nid_passport' => $tenant->nid_passport, 'phone' => $phone, 'status' => 'active'];
}

test('changing the phone changes the login, and a number that cannot be used saves nothing', function () {
    $tenant = newTenant();
    $other = newTenant('01722000000', 'N-2');
    $this->postJson("/admin/tenants/{$tenant->id}/portal-access");
    $this->postJson("/admin/tenants/{$other->id}/portal-access");

    $this->put("/admin/tenants/{$tenant->id}", tenantForm($tenant, '01733000000'))->assertSessionHasNoErrors();
    expect($tenant->fresh()->user->login_phone)->toBe('8801733000000');

    foreach (['01722000000', '017'] as $bad) {
        $this->put("/admin/tenants/{$tenant->id}", tenantForm($tenant, $bad))->assertSessionHasErrors('phone');
        expect($tenant->fresh()->phone)->toBe('01733000000')
            ->and($tenant->fresh()->user->login_phone)->toBe('8801733000000');
    }
});

test('the phone of a tenant without access can be anything', function () {
    $tenant = newTenant();
    $off = newTenant('01722000000', 'N-2');
    $this->postJson("/admin/tenants/{$off->id}/portal-access");
    $this->delete("/admin/tenants/{$off->id}/portal-access");

    $this->put("/admin/tenants/{$tenant->id}", tenantForm($tenant, '017'))->assertSessionHasNoErrors();
    $this->put("/admin/tenants/{$off->id}", tenantForm($off, '017'))->assertSessionHasNoErrors();
    expect($off->fresh()->user->login_phone)->toBeNull();
});

test('deleting a tenant deletes the portal account but never a staff account', function () {
    $tenant = newTenant();
    $this->postJson("/admin/tenants/{$tenant->id}/portal-access");
    $account = $tenant->fresh()->user_id;
    $manager = User::factory()->create();
    $odd = newTenant('01722000000', 'N-2');
    $odd->forceFill(['user_id' => $manager->id])->save();

    $this->delete("/admin/tenants/{$tenant->id}")->assertSessionHas('success');
    $this->delete("/admin/tenants/{$odd->id}")->assertSessionHas('success');

    expect(User::find($account))->toBeNull()->and(User::find($manager->id))->not->toBeNull();
});

test('the users page cannot change or delete a tenant account', function () {
    $user = portalUser();
    $this->delete("/admin/tenants/{$user->tenant->id}/portal-access");

    $this->patch("/admin/users/{$user->id}/role", ['role' => 'manager'])->assertSessionHas('error');
    $this->patch("/admin/users/{$user->id}/status", ['status' => 'active'])->assertSessionHas('error');
    $this->delete("/admin/users/{$user->id}")->assertSessionHas('error');

    expect($user->fresh())->role->toBe('tenant')->status->toBe('inactive');
    $this->get('/admin/users')->assertOk();
});

test('an account without an email cannot become staff', function () {
    $user = User::factory()->tenant()->create(['email' => null]);

    $this->patch("/admin/users/{$user->id}/role", ['role' => 'manager'])->assertSessionHas('error');

    expect($user->fresh()->role)->toBe('tenant');
});

test('managers may manage tenant logins by default', function () {
    $tenant = newTenant();

    $this->actingAs(User::factory()->create())->postJson("/admin/tenants/{$tenant->id}/portal-access")->assertOk();
});

test('the permission migration adds it to the built-in roles only', function () {
    foreach (['admin', 'manager', 'auditor'] as $role) {
        Role::findOrCreate($role, 'web')->syncPermissions([]);
    }

    (require database_path('migrations/2026_12_26_000007_add_tenant_login_permission.php'))->up();

    expect(Role::findByName('admin')->permissions->pluck('name')->all())->toBe(['manage tenant logins'])
        ->and(Role::findByName('manager')->permissions->pluck('name')->all())->toBe(['manage tenant logins'])
        ->and(Role::findByName('auditor')->permissions)->toHaveCount(0);
});

test('the account migration keeps existing accounts and stops when a login has two tenants', function () {
    // A database of its own: SQLite rebuilds the users table, which needs foreign keys off, and
    // that is impossible inside the transaction the tests run in
    config(['database.connections.upgrade' => ['database' => ':memory:'] + config('database.connections.sqlite')]);
    $default = DB::getDefaultConnection();
    DB::setDefaultConnection('upgrade');
    Artisan::call('migrate', ['--database' => 'upgrade']);

    $migration = require database_path('migrations/2026_12_26_000006_add_tenant_portal_accounts.php');
    $user = User::factory()->tenant()->create();
    $tenant = newTenant();
    $tenant->forceFill(['user_id' => $user->id])->save();
    $migration->down();
    $second = DB::table('tenants')->insertGetId(['user_id' => $user->id, 'name' => 'Twin', 'nid_passport' => 'N-9', 'phone' => '017']);

    expect(fn () => $migration->up())->toThrow(RuntimeException::class, 'Twin');

    DB::table('tenants')->where('id', $second)->delete();
    $migration->up();
    expect($tenant->fresh()->user_id)->toBe($user->id)
        ->and($user->fresh())->email->toBe($user->email)->login_phone->toBeNull()->must_change_password->toBeFalse();

    DB::setDefaultConnection($default); // so that the clean-up reaches the database of the other tests
});
