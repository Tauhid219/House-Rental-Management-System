<?php

use App\Models\AdvanceInvoice;
use App\Models\Contact;
use App\Models\Flat;
use App\Models\Lease;
use App\Models\Payment;
use App\Models\RentInvoice;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;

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

function billFor(Lease $lease, array $overrides = []): array
{
    return $overrides + ['lease_id' => $lease->id, 'billing_month' => '2026-09', 'rent_amount' => 16000];
}

function openInvoice(Lease $lease, array $overrides = []): RentInvoice
{
    return RentInvoice::create($overrides + [
        'invoice_no' => 'T-'.$lease->id.'-'.RentInvoice::count(), 'lease_id' => $lease->id, 'tenant_id' => $lease->tenant_id,
        'billing_month' => '2026-08', 'rent_amount' => 16000, 'total_payable' => 16000, 'paid_amount' => 0, 'status' => 'unpaid',
    ]);
}

function collect16k(RentInvoice $invoice, float $amount = 16000): Payment
{
    test()->post('/admin/payments', [
        'invoice_id' => $invoice->id, 'amount_paid' => $amount, 'payment_method' => 'cash', 'payment_date' => '2026-09-05',
    ])->assertSessionHasNoErrors();

    return Payment::latest('id')->first();
}

function pageProps(string $uri): array
{
    return test()->get($uri)->assertOk()->viewData('page')['props'];
}

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

/*
| Advance: adjusting against rent
*/

test('an adjustment on a new invoice reduces the advance balance', function () {
    $lease = advanceLease(30000);

    $this->post('/admin/invoices', billFor($lease, ['advance_adjustment' => 10000]))->assertSessionHasNoErrors();

    expect((float) RentInvoice::sole()->total_payable)->toBe(6000.0)
        ->and($lease->fresh()->advanceBalance())->toBe(20000.0);
});

test('a new invoice cannot use more advance than the lease has left', function () {
    $lease = advanceLease(5000);

    $this->post('/admin/invoices', billFor($lease, ['advance_adjustment' => 5000.01]))->assertSessionHasErrors('advance_adjustment');

    expect(RentInvoice::count())->toBe(0);
});

test('advance and discount together cannot exceed the bill', function () {
    $lease = advanceLease(30000);

    $this->post('/admin/invoices', billFor($lease, ['advance_adjustment' => 16000, 'discount' => 1]))->assertSessionHasErrors('advance_adjustment');
    $this->post('/admin/invoices', billFor($lease, ['discount' => 16001]))->assertSessionHasErrors('discount');

    expect(RentInvoice::count())->toBe(0);
});

test('an invoice fully covered by the advance is paid', function () {
    $lease = advanceLease(30000);

    $this->post('/admin/invoices', billFor($lease, ['advance_adjustment' => 16000]));

    expect(RentInvoice::sole()->status)->toBe('paid');
});

test('the advance can be applied to an existing unpaid invoice, changed, and removed', function () {
    $lease = advanceLease(30000);
    $invoice = openInvoice($lease);
    $url = "/admin/invoices/{$invoice->id}/advance-adjustment";

    $this->put($url, ['amount' => 16000])->assertSessionHasNoErrors();
    expect($invoice->fresh()->status)->toBe('paid')
        ->and((float) $invoice->fresh()->total_payable)->toBe(0.0)
        ->and($lease->fresh()->advanceBalance())->toBe(14000.0);

    $this->put($url, ['amount' => 0])->assertSessionHasNoErrors();
    expect($invoice->fresh()->status)->toBe('unpaid')
        ->and((float) $invoice->fresh()->total_payable)->toBe(16000.0)
        ->and($lease->fresh()->advanceBalance())->toBe(30000.0);
});

test('applying advance to an existing invoice respects the balance and money already paid', function () {
    $poor = openInvoice(advanceLease(1000, 'B-1'));
    $this->put("/admin/invoices/{$poor->id}/advance-adjustment", ['amount' => 1001])->assertSessionHasErrors('amount');

    $partlyPaid = openInvoice(advanceLease(30000, 'B-2'));
    collect16k($partlyPaid, 10000);
    $this->put("/admin/invoices/{$partlyPaid->id}/advance-adjustment", ['amount' => 6001])->assertSessionHasErrors('amount');
    $this->put("/admin/invoices/{$partlyPaid->id}/advance-adjustment", ['amount' => 6000])->assertSessionHasNoErrors();

    expect($partlyPaid->fresh()->status)->toBe('paid');
});

test('deleting an unpaid invoice returns its adjustment to the advance balance', function () {
    $lease = advanceLease(30000);
    $this->post('/admin/invoices', billFor($lease, ['advance_adjustment' => 10000]));

    $this->delete('/admin/invoices/'.RentInvoice::sole()->id);

    expect($lease->fresh()->advanceBalance())->toBe(30000.0);
});

/*
| Advance: refunding
*/

function refundPayload(float $amount): array
{
    return ['amount' => $amount, 'payment_method' => 'cash', 'refund_date' => '2026-09-30'];
}

test('part of the advance can be adjusted and the rest refunded, on a closed lease too', function () {
    $lease = advanceLease(30000, 'B-1', 'closed');
    $invoice = openInvoice($lease);
    $this->put("/admin/invoices/{$invoice->id}/advance-adjustment", ['amount' => 16000]);

    $this->post("/admin/leases/{$lease->id}/advance-refunds", refundPayload(14000))->assertSessionHasNoErrors();

    expect($lease->fresh()->advanceBalance())->toBe(0.0)
        ->and($lease->advanceRefunds()->sole()->refund_no)->toBe('REF-'.now()->format('Ym').'-0001');
});

test('a refund cannot exceed the remaining advance', function () {
    $lease = advanceLease(30000);
    $url = "/admin/leases/{$lease->id}/advance-refunds";
    $this->post($url, refundPayload(20000))->assertSessionHasNoErrors();

    $this->post($url, refundPayload(10000.01))->assertSessionHasErrors('amount');

    expect($lease->advanceRefunds()->count())->toBe(1);
});

test('voiding a refund restores the balance once and keeps the record', function () {
    $lease = advanceLease(30000);
    $this->post("/admin/leases/{$lease->id}/advance-refunds", refundPayload(20000));
    $refund = $lease->advanceRefunds()->sole();

    $this->post("/admin/advance-refunds/{$refund->id}/void", ['void_reason' => ''])->assertSessionHasErrors('void_reason');
    $this->post("/admin/advance-refunds/{$refund->id}/void", ['void_reason' => 'Entered twice'])->assertSessionHas('success');
    $this->post("/admin/advance-refunds/{$refund->id}/void", ['void_reason' => 'Again'])->assertSessionHas('error');

    expect($lease->fresh()->advanceBalance())->toBe(30000.0)
        ->and($refund->fresh()->void_reason)->toBe('Entered twice');
});

test('an advance receipt cannot be deleted once its money has been used', function () {
    $lease = advanceLease(0);
    $this->post('/admin/advance-invoices', [
        'lease_id' => $lease->id, 'tenant_id' => $lease->tenant_id, 'flat_id' => $lease->flat_id,
        'amount' => 10000, 'payment_method' => 'cash', 'payment_date' => '2026-09-01',
    ])->assertSessionHasNoErrors();
    $receipt = AdvanceInvoice::sole();
    $this->post("/admin/leases/{$lease->id}/advance-refunds", refundPayload(4000));

    $this->delete("/admin/advance-invoices/{$receipt->id}")->assertSessionHas('error');
    expect(AdvanceInvoice::count())->toBe(1);

    $this->post('/admin/advance-refunds/'.$lease->advanceRefunds()->sole()->id.'/void', ['void_reason' => 'Mistake']);
    $this->delete("/admin/advance-invoices/{$receipt->id}")->assertSessionHas('success');
    expect($lease->fresh()->advanceBalance())->toBe(0.0);
});

test('the lease page shows the advance summary and its history', function () {
    $lease = advanceLease(30000);
    $this->post('/admin/invoices', billFor($lease, ['advance_adjustment' => 10000]));
    $this->post("/admin/leases/{$lease->id}/advance-refunds", refundPayload(5000));

    $props = pageProps("/admin/leases/{$lease->id}");

    expect($props['advance'])->toEqual(['received' => 30000, 'adjusted' => 10000, 'refunded' => 5000, 'balance' => 15000])
        ->and($props['lease']['invoices'])->toHaveCount(1)
        ->and($props['lease']['advance_refunds'])->toHaveCount(1);
});

test('the new invoice form is told how much advance each lease has left', function () {
    $lease = advanceLease(30000);
    $this->post("/admin/leases/{$lease->id}/advance-refunds", refundPayload(5000));

    expect(pageProps('/admin/invoices/create')['activeLeases'][0]['advance_balance'])->toEqual(25000);
});

/*
| Voiding payments
*/

test('voiding a payment reopens the invoice and removes it from every total', function () {
    $invoice = openInvoice(advanceLease());
    collect16k($invoice, 6000);
    $payment = collect16k($invoice, 10000);
    expect($invoice->fresh()->status)->toBe('paid');

    $this->post("/admin/payments/{$payment->id}/void", ['void_reason' => 'Wrong tenant'])->assertSessionHas('success');

    expect((float) $invoice->fresh()->paid_amount)->toBe(6000.0)
        ->and($invoice->fresh()->status)->toBe('partially_paid')
        ->and($payment->fresh()->void_reason)->toBe('Wrong tenant')
        ->and($payment->fresh()->voided_by_user_id)->toBe(auth()->id());

    $range = '?start_date=2026-09-01&end_date=2026-09-30';
    expect(pageProps('/admin/payments')['stats']['total_collected'])->toEqual(6000)
        ->and(pageProps('/admin/reports')['stats']['total_income'])->toEqual(6000)
        ->and(pageProps("/admin/reports/collection{$range}")['summary']['total_collected'])->toEqual(6000)
        ->and(pageProps("/admin/reports/collection{$range}")['payments'])->toHaveCount(1)
        ->and(pageProps("/admin/reports/income-expense{$range}")['summary']['total_income'])->toEqual(6000);
});

test('advance counts as income on the day it is used on a bill, not when it is received or refunded', function () {
    $this->travelTo(Carbon::parse('2026-08-10 12:00', 'Asia/Dhaka'));
    $lease = advanceLease(30000);
    $invoice = openInvoice($lease);
    $income = fn (string $from, string $to) => pageProps("/admin/reports/income-expense?start_date={$from}&end_date={$to}")['summary'];

    $this->put("/admin/invoices/{$invoice->id}/advance-adjustment", ['amount' => 10000])->assertSessionHasNoErrors();
    $this->post("/admin/leases/{$lease->id}/advance-refunds", refundPayload(5000))->assertSessionHasNoErrors();

    // Raised a month later: only the difference belongs to September
    $this->travelTo(Carbon::parse('2026-09-10 12:00', 'Asia/Dhaka'));
    $this->put("/admin/invoices/{$invoice->id}/advance-adjustment", ['amount' => 12000])->assertSessionHasNoErrors();
    collect16k($invoice, 4000);

    expect($income('2026-08-01', '2026-08-31'))->toMatchArray(['rent_collected' => 0, 'advance_used' => 10000, 'total_income' => 10000, 'net_income' => 10000])
        ->and($income('2026-09-01', '2026-09-30'))->toMatchArray(['rent_collected' => 4000, 'advance_used' => 2000, 'total_income' => 6000]);

    $reports = pageProps('/admin/reports')['stats'];
    expect($reports['month_income'])->toEqual(6000)->and($reports['total_income'])->toEqual(16000);

    $trend = collect(pageProps('/admin/reports/income-expense')['monthlyTrend'])->pluck('income', 'month');
    expect($trend['Aug 2026'])->toEqual(10000)->and($trend['Sep 2026'])->toEqual(6000);

    // The collection report lists money handed over, so advance use is not in it
    expect(pageProps('/admin/reports/collection?start_date=2026-08-01&end_date=2026-09-30')['summary']['total_collected'])->toEqual(4000);
});

test('removing an adjustment or its invoice takes the income back', function () {
    $lease = advanceLease(30000);
    $this->post('/admin/invoices', billFor($lease, ['advance_adjustment' => 6000]))->assertSessionHasNoErrors();
    $other = openInvoice($lease, ['advance_adjustment' => 1000, 'total_payable' => 15000]);
    expect(pageProps('/admin/reports')['stats']['total_income'])->toEqual(7000);

    $this->put("/admin/invoices/{$other->id}/advance-adjustment", ['amount' => 0])->assertSessionHasNoErrors();
    expect(pageProps('/admin/reports')['stats']['total_income'])->toEqual(6000);

    $this->delete('/admin/invoices/'.RentInvoice::where('billing_month', '2026-09')->sole()->id)->assertSessionHas('success');
    expect(pageProps('/admin/reports')['stats']['total_income'])->toEqual(0);
});

test('a lease has one advance amount and no separate security deposit', function () {
    $closed = advanceLease(0, 'B-9', 'closed');

    $this->post('/admin/leases', [
        'tenant_id' => $closed->tenant_id, 'flat_id' => $closed->flat_id, 'start_date' => '2026-09-01',
        'agreed_monthly_rent' => 16000, 'advance_paid' => 32000, 'status' => 'active',
    ])->assertSessionHasNoErrors();

    $lease = Lease::latest('id')->first();
    expect($lease->advanceBalance())->toBe(32000.0)
        ->and(pageProps("/admin/leases/{$lease->id}")['lease'])->not->toHaveKey('security_deposit');
});

test('a payment needs a reason to be voided and can be voided only once', function () {
    $invoice = openInvoice(advanceLease());
    collect16k($invoice, 6000);
    $payment = collect16k($invoice, 5000);

    $this->post("/admin/payments/{$payment->id}/void")->assertSessionHasErrors('void_reason');
    $this->post("/admin/payments/{$payment->id}/void", ['void_reason' => 'Mistake']);
    $this->post("/admin/payments/{$payment->id}/void", ['void_reason' => 'Mistake'])->assertSessionHas('error');

    expect((float) $invoice->fresh()->paid_amount)->toBe(6000.0);
});

/*
| Invoice rules
*/

test('the database refuses a second invoice for the same lease and month', function () {
    $lease = advanceLease();
    openInvoice($lease);

    expect(fn () => openInvoice($lease))->toThrow(QueryException::class);
});

test('a month that does not exist is rejected', function (string $month) {
    $lease = advanceLease();

    $this->post('/admin/invoices', billFor($lease, ['billing_month' => $month]))->assertSessionHasErrors('billing_month');
    $this->post('/admin/invoices/batch', ['billing_month' => $month, 'due_date' => '2026-09-07'])->assertSessionHasErrors('billing_month');
})->with(['2026-13', '2026-00']);

test('the default due date is the 7th of the billing month even on the 31st', function () {
    Carbon::setTestNow('2026-01-31 10:00');
    $lease = advanceLease();

    $this->post('/admin/invoices', billFor($lease, ['billing_month' => '2026-02']));

    expect(RentInvoice::sole()->due_date->toDateString())->toBe('2026-02-07');
});

test('utility defaults chosen on the lease form are used by batch billing', function () {
    $flat = Flat::create(['flat_number' => 'C-1', 'floor' => '1st', 'size_sqft' => 900, 'bedrooms' => 2, 'bathrooms' => 2, 'rent_cost' => 16000, 'status' => 'vacant']);
    $tenant = Tenant::create(['name' => 'New', 'nid_passport' => '9', 'phone' => '017', 'status' => 'active']);

    $this->post('/admin/leases', [
        'tenant_id' => $tenant->id, 'flat_id' => $flat->id, 'start_date' => '2026-09-01', 'agreed_monthly_rent' => 16000,
        'status' => 'active', 'default_water_bill' => 1100, 'default_service_charge' => 2000,
        'default_internet_bill' => 500, 'default_guard_bill' => 300, 'default_gas_type' => 'billed', 'default_electricity_type' => 'prepaid',
    ])->assertSessionHasNoErrors();
    $this->post('/admin/invoices/batch', ['billing_month' => '2026-09', 'due_date' => '2026-09-07']);

    $invoice = RentInvoice::sole();
    expect((float) $invoice->total_payable)->toBe(19900.0)
        ->and($invoice->gas_type)->toBe('billed');
});

/*
| Records and pages
*/

test('the database refuses to delete a tenant or flat that has billing history', function () {
    $lease = advanceLease();
    openInvoice($lease);

    expect(fn () => $lease->tenant->delete())->toThrow(QueryException::class)
        ->and(fn () => $lease->flat->delete())->toThrow(QueryException::class)
        ->and(RentInvoice::count())->toBe(1);
});

test('searching leases keeps the status filter', function () {
    advanceLease(0, 'B-1', 'closed');

    expect(pageProps('/admin/leases?search=B-1&status=active')['leases']['data'])->toHaveCount(0)
        ->and(pageProps('/admin/leases?search=B-1&status=closed')['leases']['data'])->toHaveCount(1);
});

test('addresses without a page no longer cause a server error', function (string $uri) {
    advanceLease();

    expect($this->get($uri)->status())->toBeIn([404, 405]);
})->with(['/admin/flats/1', '/admin/tenants/1', '/admin/roles/1', '/admin/maintenances/1', '/admin/expenses/1', '/admin/advance-invoices/1/edit']);

test('the public page of a flat that is not vacant is not found', function () {
    $lease = advanceLease();

    $this->get("/flats/{$lease->flat_id}")->assertNotFound();
});

test('dates reach the browser as plain dates in the Dhaka time zone', function () {
    $previous = date_default_timezone_get();
    date_default_timezone_set('Asia/Dhaka');

    try {
        $lease = advanceLease();
        $invoice = openInvoice($lease, ['due_date' => '2026-09-07']);
        $contact = Contact::create(['name' => 'A', 'email' => 'a@example.com', 'phone' => '1', 'visit_date' => '2026-09-01']);

        expect($lease->fresh()->toArray()['start_date'])->toBe('2026-01-01')
            ->and($invoice->fresh()->toArray()['due_date'])->toBe('2026-09-07')
            ->and($contact->fresh()->toArray()['visit_date'])->toBe('2026-09-01');
    } finally {
        date_default_timezone_set($previous);
    }
});
