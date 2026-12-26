<?php

use App\Models\AuditLog;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\Tenant;
use App\Models\User;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create(['name' => 'Asha Admin']);
    $this->actingAs($this->admin);
});

function lastLog(string $type): AuditLog
{
    return AuditLog::where('subject_type', $type)->latest('id')->firstOrFail();
}

test('creating, changing and deleting a record is logged with who did it', function () {
    $expense = Expense::create(['expense_type' => 'direct', 'category' => 'others', 'title' => 'Dish', 'amount' => 500, 'expense_date' => '2026-09-05']);
    expect(lastLog('Expense'))->action->toBe('created')->user_id->toBe($this->admin->id)->user_name->toBe('Asha Admin')->subject_label->toBe('Dish');

    $expense->update(['amount' => 750]);
    $log = lastLog('Expense');
    expect($log->action)->toBe('updated')->and(array_keys($log->changes))->toBe(['amount'])
        ->and((float) $log->changes['amount']['old'])->toBe(500.0)->and((float) $log->changes['amount']['new'])->toBe(750.0);

    $expense->update(['expense_date' => '2026-09-06']);
    expect(lastLog('Expense')->changes['expense_date'])->toBe(['old' => '2026-09-05', 'new' => '2026-09-06']);

    $expense->delete();
    $log = lastLog('Expense');
    expect($log->action)->toBe('deleted')->and((float) $log->changes['amount']['old'])->toBe(750.0);
});

test('saving without a change is not logged', function () {
    $expense = Expense::create(['expense_type' => 'direct', 'category' => 'others', 'title' => 'Dish', 'amount' => 500, 'expense_date' => '2026-09-05']);
    $count = AuditLog::count();

    $expense->fresh()->update(['amount' => '500.00']);
    $expense->touch();

    expect(AuditLog::count())->toBe($count);
});

test('voiding a payment and raising an advance are logged', function () {
    $lease = advanceLease(1000);
    $payment = Payment::create(['payment_no' => 'PAY-1', 'lease_id' => $lease->id, 'amount_paid' => 100, 'payment_method' => 'cash', 'payment_date' => '2026-09-05']);

    $this->post("/admin/payments/{$payment->id}/void", ['void_reason' => 'Wrong flat']);
    expect(lastLog('Payment'))->action->toBe('voided')->subject_label->toBe('PAY-1')->changes->void_reason->toBe(['old' => null, 'new' => 'Wrong flat']);

    $this->post('/admin/advance-invoices', [
        'lease_id' => $lease->id, 'tenant_id' => $lease->tenant_id, 'flat_id' => $lease->flat_id,
        'amount' => 500, 'payment_method' => 'cash', 'payment_date' => '2026-09-02',
    ])->assertSessionHasNoErrors();
    expect((float) lastLog('Lease')->changes['advance_paid']['new'])->toBe(1500.0);
});

test('identity numbers and passwords are never written to the log', function () {
    $tenant = Tenant::create(['name' => 'Karim', 'nid_passport' => 'NID-SECRET-1', 'phone' => '017', 'status' => 'active']);
    $tenant->update(['nid_passport' => 'NID-SECRET-2', 'spouse_nid' => 'NID-SECRET-3', 'children' => [['name' => 'A', 'brc' => 'NID-SECRET-4']]]);
    expect(lastLog('Tenant')->changes)->toHaveKeys(['nid_passport', 'spouse_nid', 'children']);
    $tenant->delete();
    $this->admin->update(['password' => 'new-secret-password']);
    expect(lastLog('User')->changes)->toBe(['password' => ['old' => '[hidden]', 'new' => '[hidden]']]);

    expect(AuditLog::pluck('changes')->toJson())->not->toContain('NID-SECRET')->not->toContain($this->admin->fresh()->password);
});

test('changes to a role\'s permissions are logged', function () {
    foreach (['view flats', 'view tenants'] as $name) {
        Permission::findOrCreate($name, 'web');
    }
    $this->post('/admin/roles', ['name' => 'auditor', 'permissions' => ['view flats']]);
    expect(lastLog('Role'))->action->toBe('created')->subject_label->toBe('auditor')->changes->permissions->new->toBe(['view flats']);

    $role = Role::findByName('auditor');
    $this->put("/admin/roles/{$role->id}", ['name' => 'auditor', 'permissions' => ['view tenants']]);
    expect(lastLog('Role')->changes['permissions'])->toBe(['old' => ['view flats'], 'new' => ['view tenants']]);

    $count = AuditLog::count();
    $this->put("/admin/roles/{$role->id}", ['name' => 'auditor', 'permissions' => ['view tenants']]);
    expect(AuditLog::count())->toBe($count);

    $this->delete("/admin/roles/{$role->id}");
    expect(lastLog('Role')->action)->toBe('deleted');
});

test('the log outlives the user who made the entry', function () {
    $clerk = User::factory()->create(['name' => 'Old Clerk']);
    $this->actingAs($clerk);
    advanceLease();
    $clerk->delete();

    expect(AuditLog::where('subject_type', 'Lease')->sole())->user_id->toBeNull()->user_name->toBe('Old Clerk');
});

test('the page filters by user, record type, action, date and text', function () {
    $this->travelTo('2026-08-10 12:00');
    $lease = advanceLease(0, 'Z-77');
    $this->travelTo('2026-09-10 23:30');
    $clerk = User::factory()->create();
    $this->actingAs($clerk);
    $lease->flat->update(['rent_cost' => 1]);
    $this->actingAs($this->admin);

    $labels = fn (string $query) => collect(pageProps("/admin/audit-logs?{$query}")['logs']['data'])->pluck('subject_label')->all();

    expect($labels("user_id={$clerk->id}"))->toBe(['Z-77'])
        ->and($labels('type=Lease'))->toBe(["#{$lease->id}"])
        ->and($labels('action=updated&type=Flat'))->toBe(['Z-77'])
        ->and($labels('type=Flat&from=2026-09-10&to=2026-09-10'))->toBe(['Z-77'])
        ->and($labels('type=Flat&to=2026-08-31'))->toHaveCount(1)
        ->and($labels('search=Tenant Z-77'))->toBe(['Tenant Z-77'])
        ->and($labels('type=Nonsense&from=not-a-date'))->toBeArray();
});

test('managers do not see the audit log by default', function () {
    $this->actingAs(User::factory()->create())->get('/admin/audit-logs')->assertForbidden();
});

test('upgrading gives the audit log to the admin role only', function () {
    Permission::where('name', 'view audit log')->delete();
    (require database_path('migrations/2026_12_26_000005_add_audit_log_permission.php'))->up();

    expect(Role::findByName('admin')->hasPermissionTo('view audit log'))->toBeTrue()
        ->and(Role::findByName('manager')->hasPermissionTo('view audit log'))->toBeFalse();
});
