<?php

use App\Models\Flat;
use App\Models\Lease;
use App\Models\Maintenance;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Carbon;

function statusFlat(string $number, string $status = 'vacant'): Flat
{
    return Flat::create([
        'flat_number' => $number, 'floor' => '3rd Floor', 'size_sqft' => 1000,
        'bedrooms' => 2, 'bathrooms' => 1, 'rent_cost' => 15000, 'status' => $status,
    ]);
}

function statusLease(Flat $flat): Lease
{
    $tenant = Tenant::create([
        'name' => 'Lease Holder '.$flat->flat_number,
        'nid_passport' => (string) random_int(1000000000, 9999999999),
        'phone' => '+88019'.random_int(10000000, 99999999),
        'status' => 'active',
    ]);
    $flat->update(['status' => 'occupied']);

    return Lease::create([
        'tenant_id' => $tenant->id, 'flat_id' => $flat->id, 'start_date' => '2026-01-01',
        'agreed_monthly_rent' => 15000, 'security_deposit' => 30000, 'status' => 'active',
    ]);
}

function flatUpdatePayload(Flat $flat, string $status): array
{
    return [
        'flat_number' => $flat->flat_number, 'floor' => $flat->floor, 'size_sqft' => $flat->size_sqft,
        'bedrooms' => $flat->bedrooms, 'bathrooms' => $flat->bathrooms, 'rent_cost' => $flat->rent_cost,
        'status' => $status,
    ];
}

function ticketPayload(Flat $flat, string $status, string $title = 'Leak'): array
{
    return [
        'flat_id' => $flat->id, 'title' => $title, 'cost' => 1000,
        'reported_date' => '2026-09-01', 'status' => $status,
    ];
}

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

/*
| Advance receipts must match the linked lease
*/

test('an advance receipt cannot credit a lease that belongs to another tenant or flat', function () {
    $leaseA = statusLease(statusFlat('A1'));
    $leaseB = statusLease(statusFlat('B1'));

    $this->post(route('admin.advance-invoices.store'), [
        'lease_id' => $leaseB->id,
        'tenant_id' => $leaseA->tenant_id,
        'flat_id' => $leaseA->flat_id,
        'amount' => 10000,
        'payment_method' => 'cash',
        'payment_date' => now()->toDateString(),
    ])->assertSessionHasErrors(['tenant_id', 'flat_id']);

    expect((float) $leaseB->fresh()->advance_paid)->toBe(0.0);
});

test('a matching advance receipt is credited to its lease', function () {
    $lease = statusLease(statusFlat('A2'));

    $this->post(route('admin.advance-invoices.store'), [
        'lease_id' => $lease->id,
        'tenant_id' => $lease->tenant_id,
        'flat_id' => $lease->flat_id,
        'amount' => 10000,
        'payment_method' => 'cash',
        'payment_date' => now()->toDateString(),
    ])->assertSessionHasNoErrors();

    expect((float) $lease->fresh()->advance_paid)->toBe(10000.0);
});

/*
| Flat status cannot be edited out of step with leases
*/

test('a leased flat cannot be manually marked vacant', function () {
    $flat = statusFlat('C1');
    statusLease($flat);

    $this->put(route('admin.flats.update', $flat), flatUpdatePayload($flat, 'vacant'))
        ->assertSessionHasErrors('status');

    expect($flat->fresh()->status)->toBe('occupied');
});

test('an unleased flat cannot be marked occupied, by edit or on creation', function () {
    $flat = statusFlat('C2');

    $this->put(route('admin.flats.update', $flat), flatUpdatePayload($flat, 'occupied'))
        ->assertSessionHasErrors('status');

    $this->post(route('admin.flats.store'), ['flat_number' => 'C3'] + flatUpdatePayload($flat, 'occupied'))
        ->assertSessionHasErrors('status');
});

test('an unleased flat can still be put under maintenance and back', function () {
    $flat = statusFlat('C4');

    $this->put(route('admin.flats.update', $flat), flatUpdatePayload($flat, 'maintenance'))->assertSessionHasNoErrors();
    expect($flat->fresh()->status)->toBe('maintenance');

    $this->put(route('admin.flats.update', $flat), flatUpdatePayload($flat, 'vacant'))->assertSessionHasNoErrors();
    expect($flat->fresh()->status)->toBe('vacant');
});

/*
| Maintenance tickets keep flat status consistent
*/

test('completing one of two open tickets keeps the flat under maintenance', function () {
    $flat = statusFlat('M1');
    $this->post(route('admin.maintenances.store'), ticketPayload($flat, 'pending', 'Leak'));
    $this->post(route('admin.maintenances.store'), ticketPayload($flat, 'in_progress', 'Wiring'));
    [$first, $second] = Maintenance::orderBy('id')->get();

    $this->put(route('admin.maintenances.update', $first), ticketPayload($flat, 'completed', 'Leak'));
    expect($flat->fresh()->status)->toBe('maintenance');

    $this->put(route('admin.maintenances.update', $second), ticketPayload($flat, 'completed', 'Wiring'));
    expect($flat->fresh()->status)->toBe('vacant');
});

test('moving an open ticket to another flat releases the old flat', function () {
    $old = statusFlat('M2');
    $new = statusFlat('M3');
    $this->post(route('admin.maintenances.store'), ticketPayload($old, 'pending'));
    $ticket = Maintenance::firstOrFail();

    $this->put(route('admin.maintenances.update', $ticket), ticketPayload($new, 'pending'));

    expect($old->fresh()->status)->toBe('vacant')
        ->and($new->fresh()->status)->toBe('maintenance');
});

test('reopening a completed ticket puts the flat back under maintenance', function () {
    $flat = statusFlat('M4');
    $this->post(route('admin.maintenances.store'), ticketPayload($flat, 'completed'));
    expect($flat->fresh()->status)->toBe('vacant');

    $this->put(route('admin.maintenances.update', Maintenance::firstOrFail()), ticketPayload($flat, 'in_progress'));

    expect($flat->fresh()->status)->toBe('maintenance');
});

test('deleting the last open ticket releases the flat', function () {
    $flat = statusFlat('M5');
    $this->post(route('admin.maintenances.store'), ticketPayload($flat, 'pending'));

    $this->delete(route('admin.maintenances.destroy', Maintenance::firstOrFail()));

    expect($flat->fresh()->status)->toBe('vacant');
});

test('a ticket on a leased flat leaves it occupied, and terminating the lease leaves it under maintenance', function () {
    $flat = statusFlat('M6');
    $lease = statusLease($flat);
    $this->post(route('admin.maintenances.store'), ticketPayload($flat, 'pending'));
    expect($flat->fresh()->status)->toBe('occupied');

    $this->post(route('admin.leases.terminate', $lease));

    expect($flat->fresh()->status)->toBe('maintenance');
});

/*
| Six-month trend on the 31st
*/

test('the six-month trend lists six distinct consecutive months on the 31st', function () {
    Carbon::setTestNow('2026-03-31 10:00:00');

    $trend = $this->get(route('admin.reports.income-expense'))->viewData('page')['props']['monthlyTrend'];

    expect(collect($trend)->pluck('month')->all())
        ->toBe(['Oct 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026', 'Feb 2026', 'Mar 2026']);

    Carbon::setTestNow();
});

/*
| Public forms are rate-limited
*/

test('the public contact form is rate-limited per visitor', function () {
    auth()->logout();
    $payload = ['name' => 'Bot', 'email' => 'bot@example.com', 'phone' => '01700000000'];

    foreach (range(1, 5) as $_) {
        $this->post(route('contact.store'), $payload)->assertRedirect();
    }

    $this->post(route('contact.store'), $payload)->assertTooManyRequests();
});

test('the newsletter subscribe form is rate-limited per visitor', function () {
    auth()->logout();

    foreach (range(1, 5) as $i) {
        $this->post(route('subscribe.store'), ['email' => "reader{$i}@example.com"])->assertRedirect();
    }

    $this->post(route('subscribe.store'), ['email' => 'reader6@example.com'])->assertTooManyRequests();
});
