<?php

use App\Models\AdvanceInvoice;
use App\Models\Contact;
use App\Models\Expense;
use App\Models\Flat;
use App\Models\Lease;
use App\Models\Maintenance;
use App\Models\Notice;
use App\Models\Payment;
use App\Models\RentInvoice;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

function staffWith(string ...$permissions): User
{
    $role = Role::findOrCreate('caretaker', 'web');
    foreach ($permissions as $permission) {
        Permission::findOrCreate($permission, 'web');
    }
    $role->syncPermissions($permissions);

    return User::factory()->create(['role' => 'caretaker']);
}

/** @return array<string, int> placeholder => id */
function createPortalRecords(): array
{
    $flat = Flat::create([
        'flat_number' => 'P-1', 'floor' => '1st', 'size_sqft' => 900, 'bedrooms' => 2,
        'bathrooms' => 2, 'rent_cost' => 16000, 'status' => 'occupied',
    ]);
    $tenant = Tenant::create(['name' => 'Resident One', 'nid_passport' => '123', 'phone' => '01700000000', 'status' => 'active']);
    $lease = Lease::create([
        'tenant_id' => $tenant->id, 'flat_id' => $flat->id, 'start_date' => '2026-01-01',
        'agreed_monthly_rent' => 16000, 'status' => 'active',
    ]);
    $invoice = RentInvoice::create([
        'invoice_no' => 'INV-202609-0001', 'lease_id' => $lease->id, 'tenant_id' => $tenant->id,
        'billing_month' => '2026-09', 'rent_amount' => 16000, 'total_payable' => 16000, 'status' => 'unpaid',
    ]);
    $payment = Payment::create([
        'payment_no' => 'PAY-202609-00001', 'invoice_id' => $invoice->id, 'lease_id' => $lease->id,
        'amount_paid' => 100, 'payment_method' => 'cash', 'payment_date' => '2026-09-05',
    ]);
    $advance = AdvanceInvoice::create([
        'advance_no' => 'ADV-202609-0001', 'tenant_id' => $tenant->id, 'flat_id' => $flat->id,
        'amount' => 100, 'payment_method' => 'cash', 'payment_date' => '2026-09-05',
    ]);
    $maintenance = Maintenance::create(['flat_id' => $flat->id, 'title' => 'Tap', 'cost' => 1, 'reported_date' => '2026-09-05', 'status' => 'pending']);
    $expense = Expense::create(['expense_type' => 'direct', 'category' => 'others', 'title' => 'Dish', 'amount' => 1, 'expense_date' => '2026-09-05']);
    $contact = Contact::create(['name' => 'Lead', 'email' => 'lead@example.com', 'phone' => '017', 'status' => 'new']);

    $notice = Notice::create(['title' => 'Water', 'body' => 'Off']);

    return [
        '{notice}' => $notice->id, '{flat}' => $flat->id, '{tenant}' => $tenant->id, '{lease}' => $lease->id, '{invoice}' => $invoice->id,
        '{payment}' => $payment->id, '{advance}' => $advance->id, '{maintenance}' => $maintenance->id,
        '{expense}' => $expense->id, '{contact}' => $contact->id,
    ];
}

test('a portal action is refused without its permission and allowed with it', function (string $method, string $uri, string $permission) {
    $uri = strtr($uri, createPortalRecords());

    $this->actingAs(staffWith())->call($method, $uri)->assertForbidden();

    $status = $this->actingAs(staffWith($permission))->call($method, $uri)->status();
    expect($status)->toBeIn([200, 302]);
})->with([
    ['GET', '/admin/flats', 'view flats'],
    ['GET', '/admin/flats/create', 'create flats'],
    ['POST', '/admin/flats', 'create flats'],
    ['GET', '/admin/flats/{flat}/edit', 'edit flats'],
    ['PUT', '/admin/flats/{flat}', 'edit flats'],
    ['DELETE', '/admin/flats/{flat}', 'delete flats'],
    ['GET', '/admin/tenants', 'view tenants'],
    ['POST', '/admin/tenants', 'create tenants'],
    ['PUT', '/admin/tenants/{tenant}', 'edit tenants'],
    ['DELETE', '/admin/tenants/{tenant}', 'delete tenants'],
    ['GET', '/admin/leases', 'view leases'],
    ['POST', '/admin/leases', 'create leases'],
    ['POST', '/admin/leases/{lease}/terminate', 'edit leases'],
    ['GET', '/admin/invoices', 'view invoices'],
    ['GET', '/admin/invoices/{invoice}', 'view invoices'],
    ['POST', '/admin/invoices', 'create invoices'],
    ['POST', '/admin/invoices/batch', 'create invoices'],
    ['DELETE', '/admin/invoices/{invoice}', 'delete invoices'],
    ['GET', '/admin/advance-invoices', 'view invoices'],
    ['GET', '/admin/advance-invoices/{advance}', 'view invoices'],
    ['POST', '/admin/advance-invoices', 'create invoices'],
    ['DELETE', '/admin/advance-invoices/{advance}', 'delete invoices'],
    ['GET', '/admin/payments', 'view payments'],
    ['GET', '/admin/payments/{payment}/receipt', 'view payments'],
    ['POST', '/admin/payments', 'create payments'],
    ['POST', '/admin/payments/{payment}/void', 'void payments'],
    ['GET', '/admin/leases/{lease}', 'view leases'],
    ['GET', '/admin/leases/{lease}/edit', 'edit leases'],
    ['PUT', '/admin/leases/{lease}', 'edit leases'],
    ['POST', '/admin/leases/{lease}/renewals', 'edit leases'],
    ['POST', '/admin/leases/{lease}/documents', 'edit leases'],
    ['GET', '/admin/tenants/{tenant}/documents', 'view tenants'],
    ['POST', '/admin/tenants/{tenant}/documents', 'edit tenants'],
    ['GET', '/admin/tenants/{tenant}/portal-access', 'manage tenant logins'],
    ['POST', '/admin/tenants/{tenant}/portal-access', 'manage tenant logins'],
    ['DELETE', '/admin/tenants/{tenant}/portal-access', 'manage tenant logins'],
    ['GET', '/admin/audit-logs', 'view audit log'],
    ['POST', '/admin/leases/{lease}/advance-refunds', 'refund advances'],
    ['PUT', '/admin/invoices/{invoice}/advance-adjustment', 'edit invoices'],
    ['GET', '/admin/maintenances', 'view maintenances'],
    ['POST', '/admin/maintenances', 'create maintenances'],
    ['PUT', '/admin/maintenances/{maintenance}', 'edit maintenances'],
    ['DELETE', '/admin/maintenances/{maintenance}', 'delete maintenances'],
    ['GET', '/admin/expenses', 'view expenses'],
    ['GET', '/admin/expenses/direct-invoice', 'view expenses'],
    ['GET', '/admin/expenses/indirect-invoice', 'view expenses'],
    ['POST', '/admin/expenses', 'create expenses'],
    ['PUT', '/admin/expenses/{expense}', 'edit expenses'],
    ['DELETE', '/admin/expenses/{expense}', 'delete expenses'],
    ['GET', '/admin/reports', 'view reports'],
    ['GET', '/admin/reports/collection', 'view reports'],
    ['GET', '/admin/reports/dues', 'view reports'],
    ['GET', '/admin/reports/income-expense', 'view reports'],
    ['GET', '/admin/notices', 'view notices'],
    ['POST', '/admin/notices', 'create notices'],
    ['DELETE', '/admin/notices/{notice}', 'delete notices'],
    ['GET', '/admin/contacts', 'view contacts'],
    ['PATCH', '/admin/contacts/{contact}/status', 'edit contacts'],
    ['DELETE', '/admin/contacts/{contact}', 'delete contacts'],
]);

test('every admin route except the own-profile pages and the manual declares a permission or role', function () {
    $unprotected = collect(Route::getRoutes()->getRoutes())
        ->filter(fn ($route) => str_starts_with((string) $route->getName(), 'admin.'))
        ->reject(fn ($route) => str_starts_with($route->getName(), 'admin.profile.'))
        ->reject(fn ($route) => $route->getName() === 'admin.manual')
        ->reject(fn ($route) => collect($route->gatherMiddleware())
            ->contains(fn ($middleware) => is_string($middleware) && preg_match('/^(permission|role):/', $middleware)))
        ->map(fn ($route) => $route->getName())
        ->values()
        ->all();

    expect($unprotected)->toBe([]);
});

test('an admin can do everything even if a permission was never attached to the role', function () {
    $admin = User::factory()->admin()->create();
    Role::findByName('admin', 'web')->syncPermissions([]);

    $this->actingAs($admin)->get('/admin/reports')->assertOk();
});

test('the dashboard withholds data the user has no permission to see', function () {
    createPortalRecords();

    $props = $this->actingAs(staffWith('view flats'))->get('/dashboard')->assertOk()->viewData('page')['props'];

    expect($props['stats']['total_flats'])->toBe(1)
        ->and($props['stats']['active_tenants'])->toBeNull()
        ->and($props['stats']['monthly_rent_expected'])->toBeNull()
        ->and($props['stats']['pending_invoices_sum'])->toBeNull()
        ->and($props['stats']['paid_invoices_sum'])->toBeNull()
        ->and($props['stats']['new_contacts_count'])->toBeNull()
        ->and($props['recentLeases'])->toHaveCount(0)
        ->and($props['recentContacts'])->toHaveCount(0);
});

test('the frontend receives the permissions of the signed-in user', function () {
    $props = $this->actingAs(staffWith('view flats'))->get('/admin/flats')->viewData('page')['props'];

    expect($props['auth']['permissions'])->toBe(['view flats']);
});

test('access-control permissions are only offered when editing the admin role', function () {
    $admin = User::factory()->admin()->create();
    $manager = Role::findByName('manager', 'web');
    $adminRole = Role::findByName('admin', 'web');

    $groups = fn (string $uri) => array_keys($this->actingAs($admin)->get($uri)->viewData('page')['props']['groupedPermissions']);

    expect($groups('/admin/roles/create'))->not->toContain('Access Control (RBAC)')
        ->and($groups("/admin/roles/{$manager->id}/edit"))->not->toContain('Access Control (RBAC)')
        ->and($groups("/admin/roles/{$adminRole->id}/edit"))->toContain('Access Control (RBAC)');
});

test('upgrading an existing install adds the new permissions to the built-in roles only', function () {
    $new = ['delete maintenances', 'delete expenses', 'edit contacts', 'delete contacts'];
    Permission::whereIn('name', $new)->delete();
    foreach (['admin', 'manager', 'auditor'] as $role) {
        Role::findOrCreate($role, 'web')->syncPermissions([]);
    }

    (require database_path('migrations/2026_12_25_000001_add_missing_portal_permissions.php'))->up();

    expect(Role::findByName('admin')->permissions->pluck('name')->sort()->values()->all())->toBe(collect($new)->sort()->values()->all())
        ->and(Role::findByName('manager')->permissions->pluck('name')->all())->toBe(['edit contacts'])
        ->and(Role::findByName('auditor')->permissions)->toHaveCount(0);
});
