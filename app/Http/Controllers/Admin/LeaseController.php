<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RenewLeaseRequest;
use App\Http\Requests\Admin\StoreLeaseRequest;
use App\Http\Requests\Admin\UpdateLeaseRequest;
use App\Models\Flat;
use App\Models\Lease;
use App\Models\Tenant;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class LeaseController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Lease::query()->with(['tenant:id,name,phone', 'flat:id,flat_number,floor', 'renewals']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            // Grouped, so the OR cannot bypass the status filter below
            $query->where(function ($group) use ($search) {
                $group->whereHas('tenant', function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                })->orWhereHas('flat', function ($q) use ($search) {
                    $q->where('flat_number', 'like', "%{$search}%");
                });
            });
        }

        if ($request->filled('status') && $request->input('status') !== 'all') {
            $query->where('status', $request->input('status'));
        }

        $leases = $query->latest()->paginate(10)->withQueryString();
        $leases->getCollection()->append('current_rent');

        $stats = [
            'total' => Lease::count(),
            'active' => Lease::where('status', 'active')->count(),
            'closed' => Lease::where('status', 'closed')->count(),
            'monthly_committed' => Lease::totalCurrentRent(),
        ];

        return Inertia::render('admin/leases/index', [
            'leases' => $leases,
            'filters' => $request->only(['search', 'status']),
            'stats' => $stats,
            'today' => now()->toDateString(),
        ]);
    }

    public function create(Request $request): Response
    {
        $vacantFlats = Flat::where('status', 'vacant')
            ->select(['id', 'flat_number', 'floor', 'bedrooms', 'rent_cost'])
            ->orderBy('flat_number')
            ->get();

        $tenants = Tenant::where('status', 'active')
            ->select(explode(',', Tenant::receiptColumns($request->user())))
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/leases/create', [
            'vacantFlats' => $vacantFlats,
            'tenants' => $tenants,
        ]);
    }

    public function store(StoreLeaseRequest $request): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($data) {
            // Checked again under the lock, so two requests cannot both lease the flat
            $flat = Flat::whereKey($data['flat_id'])->lockForUpdate()->firstOrFail();

            if ($data['status'] === 'active' && ! $flat->isAvailable()) {
                throw ValidationException::withMessages(['flat_id' => StoreLeaseRequest::FLAT_TAKEN]);
            }

            Lease::create($data);
            $flat->syncStatus();
        });

        return redirect()->route('admin.leases.index')->with('success', 'Lease agreement created and flat status updated to occupied.');
    }

    /**
     * Lease details and the settlement of its advance: against invoices, by refund, or both.
     */
    public function show(Lease $lease): Response
    {
        $lease->load([
            'tenant:id,name,phone',
            'flat:id,flat_number,floor',
            'invoices' => fn ($query) => $query->orderByDesc('billing_month'),
            'advanceInvoices' => fn ($query) => $query->orderByDesc('payment_date'),
            'advanceRefunds' => fn ($query) => $query->latest('id'),
            'advanceRefunds.refundedBy:id,name',
            'advanceRefunds.voidedBy:id,name',
            'renewals.renewedBy:id,name',
            'documents.uploadedBy:id,name',
        ]);

        return Inertia::render('admin/leases/show', [
            'lease' => $lease->append('current_rent'),
            'advance' => $lease->advanceSummary(),
            'today' => now()->toDateString(),
            'documentOptions' => DocumentController::formOptions(),
        ]);
    }

    public function edit(Lease $lease): Response|RedirectResponse
    {
        if ($lease->status !== 'active') {
            return $this->refuseClosed($lease);
        }

        return Inertia::render('admin/leases/edit', [
            'lease' => $lease->load(['tenant:id,name', 'flat:id,flat_number'])->append('current_rent'),
        ]);
    }

    /**
     * Correct the terms of an active lease. Bills already issued keep their amounts.
     */
    public function update(UpdateLeaseRequest $request, Lease $lease): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($request, $lease, $data) {
            $locked = $this->lockActive($lease);

            if (isset($data['advance_paid']) && (float) $data['advance_paid'] !== (float) $locked->advance_paid) {
                $this->ensureAdvanceCanBecome((float) $data['advance_paid'], $locked, $request->user()->can('refund advances'));
            }

            $locked->update($data);
        });

        return redirect()->route('admin.leases.show', $lease)->with('success', "Lease #{$lease->id} updated.");
    }

    private function ensureAdvanceCanBecome(float $amount, Lease $lease, bool $allowed): void
    {
        $summary = $lease->advanceSummary();
        $used = round($summary['adjusted'] + $summary['refunded'], 2);
        $receipted = (float) $lease->advanceInvoices()->sum('amount');

        $error = match (true) {
            ! $allowed => 'You may not change the advance amount.',
            $amount < $used => 'Already used or refunded: '.number_format($used, 2).'. The advance cannot be less.',
            $amount < $receipted => 'Advance receipts for this lease add up to '.number_format($receipted, 2).'. The advance cannot be less.',
            default => null,
        };

        if ($error) {
            throw ValidationException::withMessages(['advance_paid' => $error]);
        }
    }

    /**
     * Extend the same lease, so its advance and unpaid bills carry on. The new rent applies
     * from the chosen billing month.
     */
    public function renew(RenewLeaseRequest $request, Lease $lease): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($request, $lease, $data) {
            $lease = $this->lockActive($lease);
            $endDate = isset($data['end_date']) ? Carbon::parse($data['end_date'])->startOfDay() : null;

            $this->ensureRenewalFits($lease, $endDate, (float) $data['monthly_rent'], $data['rent_from']);

            $lease->renewals()->create([
                'previous_end_date' => $lease->end_date,
                'end_date' => $endDate,
                'previous_rent' => $lease->agreed_monthly_rent,
                'monthly_rent' => $data['monthly_rent'],
                'rent_from' => $data['rent_from'],
                'notes' => $data['notes'] ?? null,
                'renewed_by_user_id' => $request->user()->id,
            ]);
            $lease->update(['end_date' => $endDate, 'agreed_monthly_rent' => $data['monthly_rent']]);
        });

        return redirect()->route('admin.leases.show', $lease)->with('success', "Lease #{$lease->id} renewed.");
    }

    private function ensureRenewalFits(Lease $lease, ?Carbon $endDate, float $rent, string $rentFrom): void
    {
        $rentChanges = $rent !== (float) $lease->agreed_monthly_rent;
        $earliest = max($lease->start_date->format('Y-m'), (string) $lease->renewals()->max('rent_from'));

        if ($endDate && $lease->end_date && $endDate->lte($lease->end_date)) {
            throw ValidationException::withMessages(['end_date' => "The new end date must be after {$lease->end_date->toDateString()}."]);
        }
        if ($endDate && $endDate->format('Y-m') < $rentFrom) {
            throw ValidationException::withMessages(['end_date' => 'The lease would end before the new rent starts.']);
        }
        if ($rentFrom < $earliest) {
            throw ValidationException::withMessages(['rent_from' => "The rent can change from {$earliest} at the earliest."]);
        }
        if ($rentChanges && $billed = $lease->invoices()->where('billing_month', '>=', $rentFrom)->max('billing_month')) {
            throw ValidationException::withMessages(['rent_from' => "The bill for {$billed} is already issued at the old rent. Choose a later month."]);
        }
    }

    /** Call inside a transaction: another request may have closed the lease since it was loaded. */
    private function lockActive(Lease $lease): Lease
    {
        $locked = Lease::whereKey($lease->id)->lockForUpdate()->firstOrFail();

        if ($locked->status !== 'active') {
            throw new HttpResponseException($this->refuseClosed($locked));
        }

        return $locked;
    }

    private function refuseClosed(Lease $lease): RedirectResponse
    {
        return redirect()->route('admin.leases.show', $lease)->with('error', "Lease #{$lease->id} is closed and can no longer be changed.");
    }

    public function terminate(Lease $lease): RedirectResponse
    {
        $flat = DB::transaction(function () use ($lease) {
            $lease = $this->lockActive($lease);
            $lease->update([
                'status' => 'closed',
                'end_date' => now()->toDateString(),
            ]);

            // Vacant unless another active lease or an open maintenance ticket still applies
            $lease->flat->syncStatus();

            return $lease->flat;
        });

        return redirect()->route('admin.leases.index')->with('success', "Lease #{$lease->id} terminated. Flat {$flat->flat_number} is now {$flat->status}.");
    }
}
