<?php

use App\Models\Expense;
use App\Models\Flat;
use App\Models\Lease;
use App\Models\Maintenance;
use App\Models\Payment;
use App\Models\RentInvoice;
use App\Models\Tenant;
use App\Models\User;

function safetyFlat(string $number, string $status = 'vacant'): Flat
{
    return Flat::create([
        'flat_number' => $number,
        'floor' => '2nd Floor',
        'size_sqft' => 1100,
        'bedrooms' => 2,
        'bathrooms' => 2,
        'rent_cost' => 18000,
        'status' => $status,
        'electricity_meter_no' => 'EM-SECRET-'.$number,
        'gas_card_no' => 'GC-SECRET-'.$number,
    ]);
}

function safetyTenant(): Tenant
{
    return Tenant::create([
        'name' => 'History Tenant',
        'nid_passport' => (string) random_int(1000000000, 9999999999),
        'phone' => '+88018'.random_int(10000000, 99999999),
        'status' => 'past',
    ]);
}

/** A closed lease with one fully paid invoice: the kind of history a delete used to wipe. */
function closedLeaseWithPayment(Flat $flat, Tenant $tenant): Payment
{
    $lease = Lease::create([
        'tenant_id' => $tenant->id, 'flat_id' => $flat->id, 'start_date' => '2025-01-01',
        'end_date' => '2025-12-31', 'agreed_monthly_rent' => 18000, 'security_deposit' => 0, 'status' => 'closed',
    ]);
    $invoice = RentInvoice::create([
        'invoice_no' => 'INV-202512-0001', 'lease_id' => $lease->id, 'tenant_id' => $tenant->id,
        'billing_month' => '2025-12', 'rent_amount' => 18000, 'total_payable' => 18000,
        'paid_amount' => 18000, 'due_date' => '2025-12-07', 'status' => 'paid',
    ]);

    return Payment::create([
        'payment_no' => 'PAY-202512-00001', 'invoice_id' => $invoice->id, 'lease_id' => $lease->id,
        'amount_paid' => 18000, 'payment_method' => 'cash', 'payment_date' => '2025-12-05',
    ]);
}

function inertiaProps($response): array
{
    return $response->viewData('page')['props'];
}

/*
| 1. Deletes must not cascade away financial history
*/

test('a flat with past leases and payments cannot be deleted', function () {
    $this->actingAs(User::factory()->admin()->create());
    $flat = safetyFlat('H1');
    $payment = closedLeaseWithPayment($flat, safetyTenant());

    $this->delete(route('admin.flats.destroy', $flat))->assertSessionHas('error');

    expect(Flat::find($flat->id))->not->toBeNull()
        ->and(Payment::find($payment->id))->not->toBeNull();
});

test('a flat with maintenance cost history cannot be deleted', function () {
    $this->actingAs(User::factory()->admin()->create());
    $flat = safetyFlat('H2');
    Maintenance::create([
        'flat_id' => $flat->id, 'title' => 'Leaking pipe', 'cost' => 1500,
        'reported_date' => '2026-09-01', 'status' => 'completed',
    ]);

    $this->delete(route('admin.flats.destroy', $flat))->assertSessionHas('error');

    expect(Maintenance::where('flat_id', $flat->id)->count())->toBe(1);
});

test('a tenant with past leases and payments cannot be deleted', function () {
    $this->actingAs(User::factory()->admin()->create());
    $tenant = safetyTenant();
    $payment = closedLeaseWithPayment(safetyFlat('H3'), $tenant);

    $this->delete(route('admin.tenants.destroy', $tenant))->assertSessionHas('error');

    expect(Tenant::find($tenant->id))->not->toBeNull()
        ->and(Payment::find($payment->id))->not->toBeNull();
});

test('a flat or tenant with no history can still be deleted', function () {
    $this->actingAs(User::factory()->admin()->create());
    $flat = safetyFlat('H4');
    $tenant = safetyTenant();

    $this->delete(route('admin.flats.destroy', $flat))->assertSessionHas('success');
    $this->delete(route('admin.tenants.destroy', $tenant))->assertSessionHas('success');

    expect(Flat::find($flat->id))->toBeNull()
        ->and(Tenant::find($tenant->id))->toBeNull();
});

/*
| 2. Public pages expose only vacant flats and no meter/card numbers
*/

test('the public catalogue ignores a status override and lists only vacant flats', function () {
    safetyFlat('P1');
    safetyFlat('P2', 'occupied');

    $flats = inertiaProps($this->get('/flats?status=occupied'))['flats']['data'];

    expect(collect($flats)->pluck('flat_number')->all())->toBe(['P1']);
});

test('public pages never include utility meter or card numbers', function () {
    $flat = safetyFlat('P3');
    safetyFlat('P4');

    $responses = [
        $this->get('/'),
        $this->get('/flats'),
        $this->get('/flats/'.$flat->id),
    ];

    foreach ($responses as $response) {
        $response->assertOk();
        expect(json_encode(inertiaProps($response)))
            ->not->toContain('SECRET')
            ->not->toContain('electricity_meter_no')
            ->not->toContain('gas_card_no');
    }
});

test('the admin portal still shows meter numbers to staff', function () {
    $this->actingAs(User::factory()->admin()->create());
    $flat = safetyFlat('P5');

    $props = inertiaProps($this->get(route('admin.flats.edit', $flat)));

    expect(json_encode($props))->toContain('EM-SECRET-P5');
});

/*
| 3. Edit forms receive plain Y-m-d dates that <input type="date"> accepts
*/

test('maintenance and expense dates serialise as Y-m-d', function () {
    $flat = safetyFlat('D1');
    $maintenance = Maintenance::create([
        'flat_id' => $flat->id, 'title' => 'Lift service', 'cost' => 3000,
        'reported_date' => '2026-09-10', 'completed_date' => '2026-09-12', 'status' => 'completed',
    ]);
    $expense = Expense::create([
        'category' => 'utility', 'expense_type' => 'direct', 'title' => 'Generator fuel',
        'amount' => 2500, 'expense_date' => '2026-09-15',
    ]);

    expect($maintenance->fresh()->toArray())
        ->reported_date->toBe('2026-09-10')
        ->completed_date->toBe('2026-09-12')
        ->and($expense->fresh()->toArray()['expense_date'])->toBe('2026-09-15');
});

test('the maintenance edit page receives a date the form input can display', function () {
    $this->actingAs(User::factory()->admin()->create());
    $maintenance = Maintenance::create([
        'flat_id' => safetyFlat('D2')->id, 'title' => 'Paint', 'cost' => 800,
        'reported_date' => '2026-09-10', 'status' => 'pending',
    ]);

    $props = inertiaProps($this->get(route('admin.maintenances.edit', $maintenance)));

    expect($props['maintenance']['reported_date'])->toBe('2026-09-10');
});
