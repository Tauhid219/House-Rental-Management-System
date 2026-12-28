<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAdvanceInvoiceRequest;
use App\Models\AdvanceInvoice;
use App\Models\Flat;
use App\Models\Lease;
use App\Models\Tenant;
use App\Support\DocumentNumber;
use App\Support\Money;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdvanceInvoiceController extends Controller
{
    public function index(Request $request): Response
    {
        $query = AdvanceInvoice::query()->with(['tenant:id,name,phone', 'flat:id,flat_number,floor', 'receivedBy:id,name']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('advance_no', 'like', "%{$search}%")
                    ->orWhere('transaction_id', 'like', "%{$search}%")
                    ->orWhereHas('tenant', function ($t) use ($search) {
                        $t->where('name', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    })
                    ->orWhereHas('flat', function ($f) use ($search) {
                        $f->where('flat_number', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('payment_method') && $request->input('payment_method') !== 'all') {
            $query->where('payment_method', $request->input('payment_method'));
        }

        if ($request->filled('month')) {
            $month = $request->input('month');
            $query->where('payment_date', 'like', "{$month}%");
        }

        $advanceInvoices = $query->latest('payment_date')->latest('id')->paginate(10)->withQueryString();

        $totalAdvance = AdvanceInvoice::sum('amount');
        $cashAdvance = AdvanceInvoice::where('payment_method', 'cash')->sum('amount');
        $digitalAdvance = AdvanceInvoice::whereIn('payment_method', ['mfs', 'bank'])->sum('amount');
        $chequeAdvance = AdvanceInvoice::where('payment_method', 'cheque')->sum('amount');

        $stats = [
            'total_count' => AdvanceInvoice::count(),
            'total_amount' => (float) $totalAdvance,
            'cash_amount' => (float) $cashAdvance,
            'digital_amount' => (float) $digitalAdvance,
            'cheque_amount' => (float) $chequeAdvance,
        ];

        return Inertia::render('admin/advance-invoices/index', [
            'advanceInvoices' => $advanceInvoices,
            'filters' => $request->only(['search', 'payment_method', 'month']),
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $preselectedLeaseId = $request->input('lease_id');

        $activeLeases = Lease::with(['tenant:id,name', 'flat'])
            ->where('status', 'active')
            ->get();

        $allTenants = Tenant::where('status', 'active')
            ->select(explode(',', Tenant::receiptColumns($request->user())))
            ->orderBy('name')
            ->get();

        $allFlats = Flat::select(['id', 'flat_number', 'floor', 'rent_cost', 'electricity_meter_no', 'electricity_card_no', 'water_meter_no', 'gas_meter_no', 'gas_card_no'])
            ->orderBy('flat_number')
            ->get();

        return Inertia::render('admin/advance-invoices/create', [
            'activeLeases' => $activeLeases,
            'allTenants' => $allTenants,
            'allFlats' => $allFlats,
            'preselectedLeaseId' => $preselectedLeaseId ? (int) $preselectedLeaseId : null,
            'today' => now()->toDateString(),
        ]);
    }

    public function store(StoreAdvanceInvoiceRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $flat = Flat::findOrFail($data['flat_id']);

        $advanceInvoice = DB::transaction(function () use ($data, $flat) {
            if (! empty($data['lease_id'])) {
                $this->raiseAdvance($data['lease_id'], (float) $data['amount']);
            }

            $advanceNo = DocumentNumber::next(AdvanceInvoice::class, 'advance_no', 'ADV-'.now()->format('Ym').'-', 4);

            return AdvanceInvoice::create([
                'advance_no' => $advanceNo,
                'lease_id' => $data['lease_id'] ?? null,
                'tenant_id' => $data['tenant_id'],
                'flat_id' => $flat->id,
                'amount' => $data['amount'],
                'payment_method' => $data['payment_method'],
                'transaction_id' => $data['transaction_id'] ?? null,
                'payment_date' => $data['payment_date'],
                // Populate meters from flat if not overridden in form
                'electricity_meter_no' => $data['electricity_meter_no'] ?? $flat->electricity_meter_no,
                'electricity_card_no' => $data['electricity_card_no'] ?? $flat->electricity_card_no,
                'water_meter_no' => $data['water_meter_no'] ?? $flat->water_meter_no,
                'gas_meter_no' => $data['gas_meter_no'] ?? $flat->gas_meter_no,
                'gas_card_no' => $data['gas_card_no'] ?? $flat->gas_card_no,
                'received_by_user_id' => Auth::id(),
                'notes' => $data['notes'] ?? null,
            ]);
        });

        return redirect()->route('admin.advance-invoices.show', $advanceInvoice->id)->with(
            'success',
            "Advance payment invoice {$advanceInvoice->advance_no} issued successfully."
        );
    }

    /** Call inside a transaction: the lease row stays locked until the receipt is saved too. */
    private function raiseAdvance(int $leaseId, float $amount): void
    {
        $lease = Lease::whereKey($leaseId)->lockForUpdate()->firstOrFail();
        $advance = round((float) $lease->advance_paid + $amount, 2);

        if ($lease->status !== 'active') {
            throw ValidationException::withMessages(['lease_id' => "Lease #{$lease->id} is closed and can take no more advance."]);
        }
        if ($advance > (float) Money::MAX) {
            throw ValidationException::withMessages(['amount' => 'The lease\'s total advance would be too large.']);
        }

        $lease->update(['advance_paid' => $advance]);
    }

    public function show(Request $request, AdvanceInvoice $advanceInvoice): Response
    {
        $advanceInvoice->load([
            'tenant:'.Tenant::receiptColumns($request->user()),
            'flat:id,flat_number,floor,bedrooms',
            'lease:id,start_date,agreed_monthly_rent',
            'receivedBy:id,name',
        ]);

        return Inertia::render('admin/advance-invoices/show', [
            'advanceInvoice' => $advanceInvoice,
        ]);
    }

    public function destroy(AdvanceInvoice $advanceInvoice): RedirectResponse
    {
        $no = $advanceInvoice->advance_no;

        $deleted = DB::transaction(function () use ($advanceInvoice) {
            if ($advanceInvoice->lease_id) {
                $lease = Lease::whereKey($advanceInvoice->lease_id)->lockForUpdate()->firstOrFail();
                if ($lease->advanceBalance() < (float) $advanceInvoice->amount) {
                    return false;
                }
                $lease->decrement('advance_paid', (float) $advanceInvoice->amount);
            }

            return $advanceInvoice->delete();
        });

        if (! $deleted) {
            return back()->with('error', "Cannot delete Advance Invoice {$no} because its money has already been adjusted or refunded.");
        }

        return redirect()->route('admin.advance-invoices.index')->with('success', "Advance Invoice {$no} deleted successfully.");
    }
}
