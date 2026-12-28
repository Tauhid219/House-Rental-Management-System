<?php

use App\Http\Requests\Admin\StoreLeaseRequest;
use App\Models\AdvanceInvoice;
use App\Models\AuditLog;
use App\Models\Expense;
use App\Models\Lease;
use App\Models\Payment;
use App\Models\RentInvoice;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/*
| What pages reveal, odd input, and money records under concurrent or failing requests
*/

function privateRecords(): Lease
{
    $lease = advanceLease();
    $lease->tenant->update([
        'nid_passport' => 'NID-SECRET', 'spouse_nid' => 'SPOUSE-SECRET', 'email' => 'secret@example.com', 'spouse_phone' => 'SPOUSE-PHONE',
        'permanent_address' => 'ADDRESS-SECRET', 'job_office_name' => 'OFFICE-SECRET', 'children' => [['name' => 'CHILD-SECRET', 'brc' => 'BRC-SECRET']],
    ]);
    $receiver = User::factory()->create(['name' => 'Receiver', 'email' => 'receiver-secret@example.com']);
    $invoice = RentInvoice::create([
        'invoice_no' => 'INV-1', 'lease_id' => $lease->id, 'tenant_id' => $lease->tenant_id, 'billing_month' => now()->format('Y-m'),
        'rent_amount' => 16000, 'total_payable' => 16000, 'paid_amount' => 100, 'due_date' => now()->toDateString(), 'status' => 'partially_paid',
    ]);
    Payment::create([
        'payment_no' => 'PAY-1', 'invoice_id' => $invoice->id, 'lease_id' => $lease->id, 'amount_paid' => 100, 'payment_method' => 'cash',
        'payment_date' => now()->toDateString(), 'received_by_user_id' => $receiver->id,
    ]);
    AdvanceInvoice::create([
        'advance_no' => 'ADV-1', 'lease_id' => $lease->id, 'tenant_id' => $lease->tenant_id, 'flat_id' => $lease->flat_id, 'amount' => 100,
        'payment_method' => 'cash', 'payment_date' => now()->toDateString(), 'received_by_user_id' => $receiver->id,
    ]);

    return $lease;
}

test('pages do not reveal tenants\' private details to staff who may not view tenants', function (string $permission, string $url) {
    privateRecords();
    $this->actingAs(staffWith($permission));

    $props = json_encode(pageProps($url));

    // The record itself is there
    expect($props)->toContain('Tenant B-1')->not->toContain('SECRET')->not->toContain('secret@example.com')->not->toContain('SPOUSE-PHONE');
})->with([
    ['view flats', '/admin/flats'],
    ['view payments', '/admin/payments'],
    ['view payments', '/admin/payments/1/receipt'],
    ['create payments', '/admin/payments/create'],
    ['view invoices', '/admin/invoices'],
    ['view invoices', '/admin/invoices/1'],
    ['create invoices', '/admin/invoices/create'],
    ['view invoices', '/admin/advance-invoices'],
    ['view invoices', '/admin/advance-invoices/1'],
    ['create invoices', '/admin/advance-invoices/create'],
    ['view leases', '/admin/leases'],
    ['view leases', '/admin/leases/1'],
    ['create leases', '/admin/leases/create'],
    ['view leases', '/dashboard'],
    ['view reports', '/admin/reports/dues'],
    ['view reports', '/admin/reports/collection'],
]);

test('receipts and the lease form still show the NID to staff who may view tenants', function (string $url) {
    privateRecords();
    $this->actingAs(User::factory()->create());

    expect(json_encode(pageProps($url)))->toContain('NID-SECRET')->not->toContain('SPOUSE-SECRET');
})->with(['/admin/payments/1/receipt', '/admin/advance-invoices/1', '/admin/leases/create', '/admin/advance-invoices/create']);

test('a list in the address where text is expected is ignored', function (string $url) {
    advanceLease();
    $this->actingAs(User::factory()->admin()->create());

    $this->get($url)->assertOk();
})->with([
    '/flats?search[]=x', '/flats?floor[]=x', '/flats?bedrooms[]=1', '/flats?min_rent[]=1',
    '/admin/flats?search[]=x&status[]=x&floor[]=x&bedrooms[]=1', '/admin/tenants?search[]=x&status[]=x',
    '/admin/leases?search[]=x', '/admin/invoices?search[]=x&billing_month[]=x', '/admin/payments?search[]=x&payment_method[]=x',
    '/admin/advance-invoices?search[]=x&month[]=1', '/admin/maintenances?search[]=x&flat_id[]=1', '/admin/contacts?search[]=x',
    '/admin/expenses?month[]=1&search[]=x', '/admin/expenses/direct-invoice?month[]=1', '/admin/expenses/indirect-invoice?month[]=1',
    '/admin/reports/dues?month[]=1&search[]=x', '/admin/users?search[]=x&role[]=x', '/admin/audit-logs?search[]=x',
]);

test('a report falls back to its usual dates when given something that is not a date', function (string $report, string $start) {
    $this->travelTo('2026-09-20 10:00');
    $this->actingAs(User::factory()->admin()->create());

    foreach (['start_date[]=x&end_date[]=x', 'start_date=soon&end_date=2026-99-99', 'start_date=&end_date='] as $query) {
        expect(pageProps("/admin/reports/{$report}?{$query}")['filters'])->start_date->toBe($start)->end_date->toBe('2026-09-20');
    }
    expect(pageProps("/admin/reports/{$report}?start_date=2026-02-03&end_date=2026-02-04")['filters'])
        ->start_date->toBe('2026-02-03')->end_date->toBe('2026-02-04');
})->with([['collection', '2026-09-01'], ['income-expense', '2026-01-01']]);

test('an expense statement falls back to this month when given something that is not a month', function (string $page) {
    $this->travelTo('2026-09-20 10:00');
    $this->actingAs(User::factory()->admin()->create());

    expect(pageProps("/admin/expenses/{$page}?month=x")['month'])->toBe('2026-09')
        ->and(pageProps("/admin/expenses/{$page}?month=2026-02")['month'])->toBe('2026-02');
})->with(['direct-invoice', 'indirect-invoice']);

test('money fields refuse a third decimal and amounts the database cannot hold', function (string $method, string $url, array $fields) {
    advanceLease();
    Expense::create(['expense_type' => 'direct', 'category' => 'others', 'title' => 'Dish', 'amount' => 5, 'expense_date' => '2026-09-05']);
    $this->actingAs(User::factory()->admin()->create());

    foreach ([10.555, 100000000] as $amount) {
        $this->call($method, $url, array_fill_keys($fields, $amount))->assertSessionHasErrors($fields);
    }
    $this->call($method, $url, array_fill_keys($fields, '10.55'))->assertSessionDoesntHaveErrors($fields);
})->with([
    ['POST', '/admin/expenses', ['amount']],
    ['PUT', '/admin/expenses/1', ['amount']],
    ['POST', '/admin/payments', ['amount_paid']],
    ['POST', '/admin/advance-invoices', ['amount']],
    ['POST', '/admin/leases/1/advance-refunds', ['amount']],
    ['POST', '/admin/flats', ['rent_cost']],
    ['PUT', '/admin/flats/1', ['rent_cost']],
    ['POST', '/admin/maintenances', ['cost']],
    ['POST', '/admin/leases/1/renewals', ['monthly_rent']],
    ['POST', '/admin/invoices/batch', ['other_charges']],
    ['POST', '/admin/leases', ['agreed_monthly_rent', 'advance_paid', 'default_water_bill', 'default_service_charge', 'default_internet_bill', 'default_guard_bill']],
    ['POST', '/admin/invoices', ['water_bill', 'service_charge', 'gas_bill', 'electricity_bill', 'internet_bill', 'guard_bill', 'other_charges', 'discount', 'advance_adjustment']],
]);

test('two requests at once cannot both lease the same flat', function () {
    $closed = advanceLease(0, 'B-1', 'closed');
    $form = $closed->only(['tenant_id', 'flat_id']) + ['start_date' => '2026-12-01', 'agreed_monthly_rent' => 16000, 'status' => 'active'];
    // The other request finishes after this one was validated
    $this->app->afterResolving(StoreLeaseRequest::class, fn () => Lease::create($form)->flat->syncStatus());

    $this->actingAs(User::factory()->admin()->create())->post('/admin/leases', $form)->assertSessionHasErrors('flat_id');

    expect(Lease::active()->count())->toBe(1);
});

test('a lease closed by another request meanwhile is not closed or changed again', function (string $method, string $path, array $form) {
    $lease = advanceLease();
    $this->actingAs(User::factory()->admin()->create());
    // The other request finishes after this one has loaded the lease
    $done = false;
    Lease::retrieved(function (Lease $loaded) use (&$done) {
        if (! $done) {
            $done = true;
            Lease::whereKey($loaded->id)->toBase()->update(['status' => 'closed', 'end_date' => '2026-05-05']);
        }
    });

    $this->call($method, "/admin/leases/{$lease->id}{$path}", $form)->assertSessionHas('error');

    expect($lease->fresh())->end_date->toDateString()->toBe('2026-05-05')->agreed_monthly_rent->toBe('16000.00');
})->with([
    ['POST', '/terminate', []],
    ['PUT', '', ['start_date' => '2026-01-01', 'end_date' => '2027-01-01', 'agreed_monthly_rent' => 5]],
    ['POST', '/renewals', ['end_date' => '2028-01-01', 'monthly_rent' => 5, 'rent_from' => '2027-06']],
]);

test('an advance receipt raises the advance of an active lease only, and the change is logged', function () {
    $lease = advanceLease(1000);
    $form = $lease->only(['tenant_id', 'flat_id']) + ['lease_id' => $lease->id, 'amount' => 500.25, 'payment_method' => 'cash', 'payment_date' => '2026-12-01'];
    $this->actingAs(User::factory()->admin()->create());

    $this->post('/admin/advance-invoices', $form)->assertSessionHasNoErrors();

    $change = AuditLog::where(['subject_type' => 'Lease', 'action' => 'updated'])->sole()->changes['advance_paid'];
    expect($lease->fresh()->advance_paid)->toBe('1500.25')
        ->and((float) $change['old'])->toBe(1000.0)->and((float) $change['new'])->toBe(1500.25);

    $lease->update(['status' => 'closed']);
    $this->post('/admin/advance-invoices', $form)->assertSessionHasErrors('lease_id');
    expect($lease->fresh()->advance_paid)->toBe('1500.25')->and(AdvanceInvoice::count())->toBe(1);
});

test('an advance receipt cannot raise the advance beyond what the database can hold', function () {
    $lease = advanceLease(99999999);
    $form = $lease->only(['tenant_id', 'flat_id']) + ['lease_id' => $lease->id, 'amount' => 500, 'payment_method' => 'cash', 'payment_date' => '2026-12-01'];

    $this->actingAs(User::factory()->admin()->create())->post('/admin/advance-invoices', $form)->assertSessionHasErrors('amount');
});

test('a voucher survives when saving or deleting its expense fails', function (string $method, string $event) {
    Storage::fake('local');
    Storage::disk('local')->put('vouchers/old.pdf', 'old');
    $form = ['expense_type' => 'direct', 'category' => 'others', 'title' => 'Dish', 'amount' => 5, 'expense_date' => '2026-09-05'];
    $expense = Expense::create($form + ['voucher_path' => 'vouchers/old.pdf']);
    Expense::{$event}(fn () => throw new RuntimeException('database is down'));

    $this->actingAs(User::factory()->admin()->create())
        ->call($method, "/admin/expenses/{$expense->id}", $form, [], ['voucher_file' => UploadedFile::fake()->create('new.pdf', 10, 'application/pdf')])
        ->assertServerError();

    expect(Storage::disk('local')->allFiles('vouchers'))->toBe(['vouchers/old.pdf']);
})->with([['PUT', 'updating'], ['DELETE', 'deleting']]);

test('a voucher is served like a private document', function () {
    Storage::fake('local');
    Storage::disk('local')->put('vouchers/bill.pdf', 'content');
    $expense = Expense::create(['expense_type' => 'direct', 'category' => 'others', 'title' => 'Dish', 'amount' => 5, 'expense_date' => '2026-09-05', 'voucher_path' => 'vouchers/bill.pdf']);

    $response = $this->actingAs(User::factory()->create())->get("/admin/expenses/{$expense->id}/voucher")
        ->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');

    expect($response->headers->get('Cache-Control'))->toContain('no-store')->toContain('private');
});
