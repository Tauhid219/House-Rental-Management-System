<?php

use App\Models\AuditLog;
use App\Models\Lease;
use App\Models\LeaseRenewal;
use App\Models\RentInvoice;
use App\Models\User;

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

function leaseTerms(array $overrides = []): array
{
    return $overrides + [
        'start_date' => '2026-01-01', 'end_date' => '2026-12-31', 'agreed_monthly_rent' => 16000, 'advance_paid' => 30000,
        'default_water_bill' => 500, 'default_service_charge' => 3000, 'default_internet_bill' => 0, 'default_guard_bill' => 200,
        'default_gas_type' => 'billed', 'default_electricity_type' => 'prepaid',
    ];
}

function renewal(array $overrides = []): array
{
    return $overrides + ['end_date' => '2027-12-31', 'monthly_rent' => 18000, 'rent_from' => '2027-01'];
}

/** A lease of 16,000 a month that ends on 31 December 2026 */
function yearLease(): Lease
{
    $lease = advanceLease(30000);
    $lease->update(['end_date' => '2026-12-31']);

    return $lease;
}

function billMonth(Lease $lease, string $month): float
{
    test()->post('/admin/invoices', ['lease_id' => $lease->id, 'billing_month' => $month, 'rent_amount' => 1])->assertSessionHasNoErrors();

    return (float) RentInvoice::where('lease_id', $lease->id)->where('billing_month', $month)->sole()->rent_amount;
}

test('the terms of an active lease can be edited without touching its tenant, flat or issued bills', function () {
    $lease = yearLease();
    billMonth($lease, '2026-08');

    $this->put("/admin/leases/{$lease->id}", leaseTerms(['agreed_monthly_rent' => 17000, 'flat_id' => 999, 'tenant_id' => 999, 'status' => 'closed']))
        ->assertRedirect("/admin/leases/{$lease->id}")->assertSessionHasNoErrors();

    $fresh = $lease->fresh();
    expect((float) $fresh->agreed_monthly_rent)->toBe(17000.0)
        ->and((float) $fresh->default_guard_bill)->toBe(200.0)
        ->and($fresh->default_gas_type)->toBe('billed')
        ->and($fresh->only(['flat_id', 'tenant_id', 'status']))->toBe($lease->only(['flat_id', 'tenant_id', 'status']))
        ->and((float) RentInvoice::sole()->rent_amount)->toBe(16000.0);
});

test('a lease cannot end before it starts', function () {
    $this->put('/admin/leases/'.yearLease()->id, leaseTerms(['end_date' => '2025-12-31']))->assertSessionHasErrors('end_date');
});

test('a closed lease can be neither edited nor renewed', function () {
    $lease = advanceLease(30000, 'B-1', 'closed');

    $this->get("/admin/leases/{$lease->id}/edit")->assertRedirect("/admin/leases/{$lease->id}")->assertSessionHas('error');
    $this->put("/admin/leases/{$lease->id}", leaseTerms(['agreed_monthly_rent' => 1]))->assertSessionHas('error');
    $this->post("/admin/leases/{$lease->id}/renewals", renewal())->assertSessionHas('error');

    expect((float) $lease->fresh()->agreed_monthly_rent)->toBe(16000.0)->and(LeaseRenewal::count())->toBe(0);
});

test('the advance cannot be lowered below what has been used or receipted', function () {
    $lease = yearLease();
    $this->post("/admin/leases/{$lease->id}/advance-refunds", ['amount' => 5000, 'payment_method' => 'cash', 'refund_date' => '2026-09-01']);

    $this->put("/admin/leases/{$lease->id}", leaseTerms(['advance_paid' => 4999]))->assertSessionHasErrors('advance_paid');
    $this->put("/admin/leases/{$lease->id}", leaseTerms(['advance_paid' => 5000]))->assertSessionHasNoErrors();
    expect($lease->fresh()->advanceBalance())->toBe(0.0);

    $this->post('/admin/advance-invoices', [
        'lease_id' => $lease->id, 'tenant_id' => $lease->tenant_id, 'flat_id' => $lease->flat_id,
        'amount' => 8000, 'payment_method' => 'cash', 'payment_date' => '2026-09-02',
    ])->assertSessionHasNoErrors();
    $this->put("/admin/leases/{$lease->id}", leaseTerms(['advance_paid' => 7999]))->assertSessionHasErrors('advance_paid');
});

test('only someone who may refund advances can change the advance amount', function () {
    $lease = yearLease();
    $this->actingAs(User::factory()->create()); // manager: may edit leases, may not refund

    $this->put("/admin/leases/{$lease->id}", leaseTerms(['advance_paid' => 1]))->assertSessionHasErrors('advance_paid');
    $this->put("/admin/leases/{$lease->id}", leaseTerms(['default_guard_bill' => 300]))->assertSessionHasNoErrors();

    expect((float) $lease->fresh()->advance_paid)->toBe(30000.0)->and((float) $lease->fresh()->default_guard_bill)->toBe(300.0);
});

test('renewing keeps the lease and its advance, and records the old terms', function () {
    $lease = yearLease();

    $this->post("/admin/leases/{$lease->id}/renewals", renewal(['notes' => 'Agreed by phone']))->assertSessionHasNoErrors();

    $fresh = $lease->fresh();
    $record = LeaseRenewal::sole();
    expect(Lease::count())->toBe(1)
        ->and($fresh->end_date->toDateString())->toBe('2027-12-31')
        ->and((float) $fresh->agreed_monthly_rent)->toBe(18000.0)
        ->and($fresh->advanceBalance())->toBe(30000.0)
        ->and((float) $record->previous_rent)->toBe(16000.0)
        ->and($record->previous_end_date->toDateString())->toBe('2026-12-31')
        ->and($record->renewed_by_user_id)->toBe(auth()->id());
});

test('the new rent applies from the chosen month, for single and batch bills', function () {
    $lease = yearLease();
    $this->post("/admin/leases/{$lease->id}/renewals", renewal())->assertSessionHasNoErrors();
    $this->post("/admin/leases/{$lease->id}/renewals", renewal(['end_date' => '2028-12-31', 'monthly_rent' => 20000, 'rent_from' => '2028-01']))->assertSessionHasNoErrors();

    expect(billMonth($lease, '2026-12'))->toBe(16000.0)
        ->and(billMonth($lease, '2027-01'))->toBe(18000.0)
        ->and(billMonth($lease, '2028-01'))->toBe(20000.0);

    foreach (['2026-11' => 16000, '2027-12' => 18000, '2028-02' => 20000] as $month => $rent) {
        $this->post('/admin/invoices/batch', ['billing_month' => $month, 'due_date' => "{$month}-07"])->assertSessionHasNoErrors();
        expect((float) RentInvoice::where('billing_month', $month)->sole()->rent_amount)->toBe((float) $rent);
    }
});

test('a renewal must extend the lease and may not change the rent of issued bills', function () {
    $lease = yearLease();
    billMonth($lease, '2027-01');
    $url = "/admin/leases/{$lease->id}/renewals";

    $this->post($url, renewal(['end_date' => '2026-12-31']))->assertSessionHasErrors('end_date');
    $this->post($url, renewal())->assertSessionHasErrors('rent_from');
    $this->post($url, renewal(['rent_from' => '2025-12']))->assertSessionHasErrors('rent_from');
    $this->post($url, renewal(['rent_from' => '2028-01']))->assertSessionHasErrors('end_date');
    expect(LeaseRenewal::count())->toBe(0);

    // The same rent does not affect the issued bill
    $this->post($url, renewal(['monthly_rent' => 16000]))->assertSessionHasNoErrors();
    // Renewals go forward in time
    $this->post($url, renewal(['end_date' => '2028-12-31', 'rent_from' => '2026-12']))->assertSessionHasErrors('rent_from');
    expect(LeaseRenewal::count())->toBe(1);
});

test('until the new rent starts, the portal shows and totals the current rent', function () {
    $this->travelTo('2026-10-10 12:00');
    $lease = yearLease();
    $this->post("/admin/leases/{$lease->id}/renewals", renewal())->assertSessionHasNoErrors();

    $shown = fn () => [
        (float) pageProps("/admin/leases/{$lease->id}")['lease']['current_rent'],
        (float) pageProps('/admin/leases')['leases']['data'][0]['current_rent'],
        (float) pageProps('/admin/leases')['stats']['monthly_committed'],
        (float) pageProps('/dashboard')['stats']['monthly_rent_expected'],
        (float) pageProps('/dashboard')['recentLeases'][0]['current_rent'],
    ];

    expect($shown())->toBe(array_fill(0, 5, 16000.0));
    $this->travelTo('2027-01-01 00:30');
    expect($shown())->toBe(array_fill(0, 5, 18000.0));
});

test('a renewal is logged with plain dates', function () {
    $lease = yearLease();
    $this->post("/admin/leases/{$lease->id}/renewals", renewal());

    $log = AuditLog::where('subject_type', 'Lease')->latest('id')->first();
    expect($log->changes['end_date'])->toBe(['old' => '2026-12-31', 'new' => '2027-12-31']);
});
