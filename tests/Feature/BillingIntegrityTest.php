<?php

use App\Models\AdvanceInvoice;
use App\Models\Flat;
use App\Models\Lease;
use App\Models\Payment;
use App\Models\RentInvoice;
use App\Models\Tenant;
use App\Models\User;

function makeFlat(string $number, string $status = 'vacant'): Flat
{
    return Flat::create([
        'flat_number' => $number,
        'floor' => '1st Floor',
        'size_sqft' => 1200,
        'bedrooms' => 3,
        'bathrooms' => 2,
        'rent_cost' => 20000,
        'status' => $status,
    ]);
}

function makeTenant(string $name): Tenant
{
    return Tenant::create([
        'name' => $name,
        'nid_passport' => (string) random_int(1000000000, 9999999999),
        'phone' => '+88017'.random_int(10000000, 99999999),
        'status' => 'active',
    ]);
}

function makeLease(Flat $flat, ?Tenant $tenant = null, string $status = 'active'): Lease
{
    return Lease::create([
        'tenant_id' => ($tenant ?? makeTenant('Tenant '.$flat->flat_number))->id,
        'flat_id' => $flat->id,
        'start_date' => '2026-01-01',
        'agreed_monthly_rent' => 20000,
        'security_deposit' => 40000,
        'status' => $status,
    ]);
}

function invoiceFor(Lease $lease, string $month = '2026-09'): array
{
    return ['lease_id' => $lease->id, 'billing_month' => $month, 'rent_amount' => 20000];
}

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->actingAs($this->admin);
});

/*
| Document numbering
*/

test('deleting an invoice does not cause the next invoice number to collide', function () {
    $leases = collect(['A1', 'A2', 'A3', 'A4'])->map(fn ($n) => makeLease(makeFlat($n, 'occupied')));

    foreach ($leases->take(3) as $lease) {
        $this->post(route('admin.invoices.store'), invoiceFor($lease))->assertSessionHasNoErrors();
    }

    $middle = RentInvoice::where('invoice_no', 'INV-202609-0002')->firstOrFail();
    $this->delete(route('admin.invoices.destroy', $middle))->assertRedirect();

    $this->post(route('admin.invoices.store'), invoiceFor($leases[3]))
        ->assertRedirect(route('admin.invoices.index'));

    expect(RentInvoice::where('lease_id', $leases[3]->id)->value('invoice_no'))->toBe('INV-202609-0004')
        ->and(RentInvoice::pluck('invoice_no')->duplicates())->toBeEmpty();
});

test('batch generation continues numbering after a deleted invoice', function () {
    $leases = collect(['B1', 'B2', 'B3'])->map(fn ($n) => makeLease(makeFlat($n, 'occupied')));

    $this->post(route('admin.invoices.store'), invoiceFor($leases[0]));
    $this->post(route('admin.invoices.store'), invoiceFor($leases[1]));
    RentInvoice::where('invoice_no', 'INV-202609-0001')->firstOrFail()->delete();

    $this->post(route('admin.invoices.batch'), ['billing_month' => '2026-09', 'due_date' => '2026-09-07'])
        ->assertRedirect(route('admin.invoices.index'));

    expect(RentInvoice::count())->toBe(3)
        ->and(RentInvoice::where('lease_id', $leases[0]->id)->value('invoice_no'))->toBe('INV-202609-0003')
        ->and(RentInvoice::pluck('invoice_no')->duplicates())->toBeEmpty();
});

test('advance receipts get unique sequential numbers', function () {
    $lease = makeLease(makeFlat('C1', 'occupied'));
    $payload = [
        'lease_id' => $lease->id,
        'tenant_id' => $lease->tenant_id,
        'flat_id' => $lease->flat_id,
        'amount' => 5000,
        'payment_method' => 'cash',
        'payment_date' => now()->toDateString(),
    ];

    $prefix = 'ADV-'.now()->format('Ym').'-';

    $response = $this->post(route('admin.advance-invoices.store'), $payload);
    $response->assertRedirect(route('admin.advance-invoices.show', AdvanceInvoice::max('id')))
        ->assertSessionHas('success', "Advance payment invoice {$prefix}0001 issued successfully.");
    $this->post(route('admin.advance-invoices.store'), $payload)->assertSessionHas('success');
    AdvanceInvoice::orderBy('id')->first()->delete();
    $this->post(route('admin.advance-invoices.store'), $payload)->assertSessionHas('success');

    expect(AdvanceInvoice::orderBy('id')->pluck('advance_no')->all())->toBe([$prefix.'0002', $prefix.'0003']);
});

/*
| Payments
*/

test('a payment larger than the outstanding due is rejected', function () {
    $lease = makeLease(makeFlat('D1', 'occupied'));
    $this->post(route('admin.invoices.store'), invoiceFor($lease));
    $invoice = RentInvoice::firstOrFail();

    $this->post(route('admin.payments.store'), [
        'invoice_id' => $invoice->id,
        'amount_paid' => 20000.01,
        'payment_method' => 'cash',
        'payment_date' => now()->toDateString(),
    ])->assertSessionHasErrors('amount_paid');

    expect(Payment::count())->toBe(0)
        ->and((float) $invoice->fresh()->paid_amount)->toBe(0.0);
});

test('partial then exact payments settle the invoice, and further payments are refused', function () {
    $lease = makeLease(makeFlat('D2', 'occupied'));
    $this->post(route('admin.invoices.store'), invoiceFor($lease));
    $invoice = RentInvoice::firstOrFail();
    $pay = fn (float $amount) => $this->post(route('admin.payments.store'), [
        'invoice_id' => $invoice->id,
        'amount_paid' => $amount,
        'payment_method' => 'bkash',
        'payment_date' => now()->toDateString(),
    ]);

    $pay(12000)->assertSessionHasNoErrors();
    expect($invoice->fresh()->status)->toBe('partially_paid');

    $pay(8000)->assertSessionHasNoErrors();
    expect($invoice->fresh()->status)->toBe('paid');

    $pay(1)->assertSessionHasErrors('amount_paid');

    $prefix = 'PAY-'.now()->format('Ym').'-';
    expect(Payment::orderBy('id')->pluck('payment_no')->all())->toBe([$prefix.'00001', $prefix.'00002'])
        ->and((float) $invoice->fresh()->paid_amount)->toBe(20000.0);
});

/*
| Leases
*/

function leasePayload(Flat $flat, Tenant $tenant, string $status = 'active'): array
{
    return [
        'tenant_id' => $tenant->id,
        'flat_id' => $flat->id,
        'start_date' => '2026-09-01',
        'agreed_monthly_rent' => 20000,
        'security_deposit' => 40000,
        'status' => $status,
    ];
}

test('an active lease cannot be opened on a flat that already has one', function () {
    $flat = makeFlat('E1', 'occupied');
    makeLease($flat);

    $this->post(route('admin.leases.store'), leasePayload($flat, makeTenant('Second Tenant')))
        ->assertSessionHasErrors('flat_id');

    expect(Lease::where('flat_id', $flat->id)->count())->toBe(1);
});

test('an active lease cannot be opened on a flat under maintenance', function () {
    $flat = makeFlat('E2', 'maintenance');

    $this->post(route('admin.leases.store'), leasePayload($flat, makeTenant('Someone')))
        ->assertSessionHasErrors('flat_id');
});

test('a closed historical lease can still be recorded for an occupied flat', function () {
    $flat = makeFlat('E3', 'occupied');
    makeLease($flat);

    $this->post(route('admin.leases.store'), leasePayload($flat, makeTenant('Former Tenant'), 'closed'))
        ->assertSessionHasNoErrors();

    expect(Lease::where('flat_id', $flat->id)->count())->toBe(2);
});

test('an active lease on a vacant flat still works and occupies the flat', function () {
    $flat = makeFlat('E4');

    $this->post(route('admin.leases.store'), leasePayload($flat, makeTenant('New Tenant')))
        ->assertRedirect(route('admin.leases.index'));

    expect($flat->fresh()->status)->toBe('occupied');
});

test('terminating an already-closed lease does not vacate the flat', function () {
    $flat = makeFlat('F1', 'occupied');
    $oldLease = makeLease($flat, status: 'closed');
    makeLease($flat);

    $this->post(route('admin.leases.terminate', $oldLease))->assertSessionHas('error');

    expect($flat->fresh()->status)->toBe('occupied');
});

test('terminating an active lease vacates the flat', function () {
    $flat = makeFlat('F2', 'occupied');
    $lease = makeLease($flat);

    $this->post(route('admin.leases.terminate', $lease))->assertSessionHas('success');

    expect($lease->fresh()->status)->toBe('closed')
        ->and($flat->fresh()->status)->toBe('vacant');
});
