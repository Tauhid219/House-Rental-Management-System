<?php

use App\Models\AdvanceInvoice;
use App\Models\AdvanceRefund;
use App\Models\Flat;
use App\Models\Lease;
use App\Models\Payment;
use App\Models\RentInvoice;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Carbon;

/*
| What a tenant sees, and above all what they do not see
*/

function bill(Tenant $tenant, string $month, array $overrides = []): RentInvoice
{
    return RentInvoice::create($overrides + [
        'invoice_no' => "INV-{$tenant->id}-{$month}", 'lease_id' => $tenant->leases()->first()->id, 'tenant_id' => $tenant->id,
        'billing_month' => $month, 'rent_amount' => 16000, 'total_payable' => 16000, 'paid_amount' => 0,
        'due_date' => "{$month}-07", 'status' => 'unpaid',
    ]);
}

function pay(RentInvoice $invoice, float $amount, string $date = '2026-12-05'): Payment
{
    return Payment::create([
        'payment_no' => 'PAY-'.(Payment::count() + 1), 'invoice_id' => $invoice->id, 'lease_id' => $invoice->lease_id,
        'amount_paid' => $amount, 'payment_method' => 'bkash', 'transaction_id' => 'TX-1', 'payment_date' => $date,
        'received_by_user_id' => User::factory()->create(['name' => 'Secret Collector'])->id, 'notes' => 'secret note',
    ]);
}

function advance(Tenant $tenant, array $overrides = []): AdvanceInvoice
{
    return AdvanceInvoice::create($overrides + [
        'advance_no' => 'ADV-'.(AdvanceInvoice::count() + 1), 'tenant_id' => $tenant->id, 'flat_id' => Flat::first()->id,
        'amount' => 30000, 'payment_method' => 'mfs', 'payment_date' => '2026-01-01', 'notes' => 'secret note',
    ]);
}

beforeEach(function () {
    Carbon::setTestNow('2026-12-26 10:00');
    $this->user = portalUser();
    $this->me = $this->user->tenant;
    $this->other = portalUser('01722000000', 'B-2')->tenant;
    $this->actingAs($this->user);
});

test('home shows what is owed, by when, and the last three bills', function () {
    bill($this->me, '2026-09', ['paid_amount' => 16000, 'status' => 'paid']);
    bill($this->me, '2026-10', ['paid_amount' => 6000, 'status' => 'partially_paid']);
    bill($this->me, '2026-11');
    bill($this->me, '2026-12', ['due_date' => '2027-01-07']);
    bill($this->other, '2026-08');

    $props = pageProps('/my');

    expect($props['flat'])->toBe('B-1')
        ->and($props['due'])->toEqual(['total' => 42000, 'date' => '2026-10-07', 'overdue' => true])
        ->and(collect($props['bills'])->pluck('month')->all())->toBe(['2026-12', '2026-11', '2026-10']);
});

test('a bill is not overdue on its due date', function () {
    bill($this->me, '2026-12', ['due_date' => '2026-12-26']);

    expect(pageProps('/my')['due']['overdue'])->toBeFalse();
});

test('a tenant without bills or a lease sees empty pages', function () {
    $this->me->leases()->delete();

    expect(pageProps('/my'))->flat->toBeNull()->due->toEqual(['total' => 0, 'date' => null, 'overdue' => false])->bills->toBe([])
        ->and(pageProps('/my/bills')['bills'])->toBe([])
        ->and(pageProps('/my/payments')['payments'])->toBe([])
        ->and(pageProps('/my/account')['leases'])->toBe([]);
});

test('the bill list has only own bills, newest month first', function () {
    bill($this->me, '2026-10');
    $new = bill($this->me, '2026-11', ['paid_amount' => 6000, 'status' => 'partially_paid']);
    bill($this->other, '2026-12');

    $bills = pageProps('/my/bills')['bills'];

    expect($bills)->toHaveCount(2)
        ->and($bills[0])->toEqual(['id' => $new->id, 'month' => '2026-11', 'total' => 16000, 'due' => 10000, 'status' => 'partially_paid']);
});

test('a bill lists its lines and they add up to the total', function () {
    $invoice = bill($this->me, '2026-12', [
        'water_bill' => 1100, 'service_charge' => 2000, 'utility_charges' => 3100, 'other_charges' => 500, 'other_charges_description' => 'Lift repair',
        'discount' => 600, 'advance_adjustment' => 4000, 'total_payable' => 15000, 'paid_amount' => 5000, 'status' => 'partially_paid',
    ]);
    $payment = pay($invoice, 5000);
    pay($invoice, 900)->markVoided($this->user, 'secret reason');

    $bill = pageProps("/my/bills/{$invoice->id}")['bill'];

    expect($bill)->toEqual([
        'number' => $invoice->invoice_no, 'month' => '2026-12', 'flat' => 'B-1', 'due_date' => '2026-12-07', 'status' => 'partially_paid',
        'lines' => [
            ['type' => 'rent', 'amount' => 16000], ['type' => 'water', 'amount' => 1100], ['type' => 'service', 'amount' => 2000],
            ['type' => 'other', 'amount' => 500], ['type' => 'discount', 'amount' => -600], ['type' => 'advance', 'amount' => -4000],
        ],
        'other_description' => 'Lift repair', 'total' => 15000, 'paid' => 5000, 'due' => 10000,
        'payments' => [['id' => $payment->id, 'date' => '2026-12-05', 'amount' => 5000]],
    ])->and(collect($bill['lines'])->sum('amount'))->toEqual($bill['total']);
});

test('an old bill with only a utility total still adds up', function () {
    $invoice = bill($this->me, '2026-08', ['utility_charges' => 3000, 'total_payable' => 19000]);

    expect(pageProps("/my/bills/{$invoice->id}")['bill']['lines'])->toEqual([['type' => 'rent', 'amount' => 16000], ['type' => 'utility', 'amount' => 3000]]);
});

test('payments and advances are one list, newest first, without voided or foreign ones', function () {
    $invoice = bill($this->me, '2026-11');
    $payment = pay($invoice, 5000);
    pay($invoice, 900)->markVoided($this->user, 'secret reason');
    $advance = advance($this->me);
    pay(bill($this->other, '2026-11'), 7000);
    advance($this->other);

    expect(pageProps('/my/payments')['payments'])->toEqual([
        ['type' => 'rent', 'id' => $payment->id, 'date' => '2026-12-05', 'amount' => 5000, 'method' => 'bkash', 'month' => '2026-11'],
        ['type' => 'advance', 'id' => $advance->id, 'date' => '2026-01-01', 'amount' => 30000, 'method' => 'mfs', 'month' => null],
    ]);
});

test('receipts show the agreed fields and nothing of the office', function () {
    $invoice = bill($this->me, '2026-11');
    $payment = pay($invoice, 5000);
    $advance = advance($this->me, ['transaction_id' => 'TX-2']);

    $rent = $this->get("/my/payments/{$payment->id}")->assertOk()->assertDontSee('secret note')->assertDontSee('Secret Collector');
    expect($rent->viewData('page')['props']['receipt'])->toEqual([
        'type' => 'rent', 'number' => $payment->payment_no, 'date' => '2026-12-05', 'tenant' => 'Tenant B-1', 'flat' => 'B-1',
        'bill_number' => $invoice->invoice_no, 'month' => '2026-11', 'amount' => 5000, 'method' => 'bkash', 'transaction_id' => 'TX-1',
    ]);

    $this->get("/my/advances/{$advance->id}")->assertOk()->assertDontSee('secret note');
    expect(pageProps("/my/advances/{$advance->id}")['receipt'])->toEqual([
        'type' => 'advance', 'number' => $advance->advance_no, 'date' => '2026-01-01', 'tenant' => 'Tenant B-1', 'flat' => 'B-1',
        'bill_number' => null, 'month' => null, 'amount' => 30000, 'method' => 'mfs', 'transaction_id' => 'TX-2',
    ]);
});

test('records of another tenant and voided payments are not found', function () {
    $foreign = bill($this->other, '2026-11');
    $foreignPayment = pay($foreign, 5000);
    $foreignAdvance = advance($this->other);
    $voided = pay(bill($this->me, '2026-11'), 5000);
    $voided->markVoided($this->user, 'mistake');

    foreach (["bills/{$foreign->id}", "payments/{$foreignPayment->id}", "advances/{$foreignAdvance->id}", "payments/{$voided->id}", 'bills/999', 'bills/abc'] as $uri) {
        $this->get("/my/{$uri}")->assertNotFound();
    }
});

test('the account page shows own leases, the active one first, with the advance', function () {
    $active = $this->me->leases()->first();
    $active->update(['advance_paid' => 30000, 'end_date' => '2027-06-30']);
    bill($this->me, '2026-11', ['advance_adjustment' => 10000, 'total_payable' => 6000]);
    AdvanceRefund::create(['refund_no' => 'REF-1', 'lease_id' => $active->id, 'amount' => 5000, 'payment_method' => 'cash', 'refund_date' => '2026-12-01']);
    $flat = Flat::create(['flat_number' => 'A-9', 'floor' => '1st', 'size_sqft' => 900, 'bedrooms' => 2, 'bathrooms' => 2, 'rent_cost' => 9000, 'status' => 'vacant']);
    Lease::create(['tenant_id' => $this->me->id, 'flat_id' => $flat->id, 'start_date' => '2024-01-01', 'end_date' => '2025-12-31', 'agreed_monthly_rent' => 9000, 'status' => 'closed']);

    $leases = pageProps('/my/account')['leases'];

    expect($leases)->toHaveCount(2)
        ->and($leases[0])->toEqual([
            'flat' => 'B-1', 'active' => true, 'start' => '2026-01-01', 'end' => '2027-06-30', 'rent' => 16000,
            'advance' => ['received' => 30000, 'adjusted' => 10000, 'refunded' => 5000, 'balance' => 15000],
        ])
        ->and($leases[1]['flat'])->toBe('A-9')->and($leases[1]['active'])->toBeFalse();
});

test('a closed lease shows the last rent, not a later one', function () {
    $lease = $this->me->leases()->first();
    $lease->update(['status' => 'closed']);

    expect(pageProps('/my/account')['leases'][0]['rent'])->toEqual(16000)
        ->and(pageProps('/my')['flat'])->toBeNull();
});
