<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BatchGenerateInvoiceRequest;
use App\Http\Requests\Admin\StoreRentInvoiceRequest;
use App\Models\Lease;
use App\Models\RentInvoice;
use App\Support\DocumentNumber;
use Carbon\Carbon;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RentInvoiceController extends Controller
{
    public function index(Request $request): Response
    {
        $query = RentInvoice::query()->with(['tenant', 'lease.flat']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('invoice_no', 'like', "%{$search}%")
                    ->orWhereHas('tenant', function ($t) use ($search) {
                        $t->where('name', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    })
                    ->orWhereHas('lease.flat', function ($f) use ($search) {
                        $f->where('flat_number', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('status') && $request->input('status') !== 'all') {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('billing_month') && $request->input('billing_month') !== 'all') {
            $query->where('billing_month', $request->input('billing_month'));
        }

        $invoices = $query->latest('id')->paginate(10)->withQueryString();

        $totalPayable = RentInvoice::sum('total_payable');
        $totalPaid = RentInvoice::sum('paid_amount');
        $totalDue = max(0, $totalPayable - $totalPaid);

        $stats = [
            'total_invoices' => RentInvoice::count(),
            'unpaid_count' => RentInvoice::where('status', 'unpaid')->count(),
            'partially_paid_count' => RentInvoice::where('status', 'partially_paid')->count(),
            'paid_count' => RentInvoice::where('status', 'paid')->count(),
            'total_payable' => (float) $totalPayable,
            'total_paid' => (float) $totalPaid,
            'total_due' => (float) $totalDue,
        ];

        $billingMonths = RentInvoice::select('billing_month')
            ->distinct()
            ->orderBy('billing_month', 'desc')
            ->pluck('billing_month');

        return Inertia::render('admin/invoices/index', [
            'invoices' => $invoices,
            'filters' => $request->only(['search', 'status', 'billing_month']),
            'stats' => $stats,
            'billingMonths' => $billingMonths,
            'currentMonth' => now()->format('Y-m'),
        ]);
    }

    public function create(): Response
    {
        $activeLeases = Lease::where('status', 'active')
            ->with(['tenant', 'flat', 'renewals'])
            ->get()
            ->each(fn (Lease $lease) => $lease->setAttribute('advance_balance', $lease->advanceBalance()));

        $currentMonth = now()->format('Y-m');
        $seventhDueDate = Carbon::createFromFormat('!Y-m', $currentMonth)->startOfMonth()->addDays(6)->toDateString(); // 7th of month

        return Inertia::render('admin/invoices/create', [
            'activeLeases' => $activeLeases,
            'defaultBillingMonth' => $currentMonth,
            'defaultDueDate' => $seventhDueDate,
        ]);
    }

    public function store(StoreRentInvoiceRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $lease = Lease::with(['tenant', 'flat'])->findOrFail($data['lease_id']);

        // Check if invoice for this lease and month already exists
        $exists = RentInvoice::where('lease_id', $lease->id)
            ->where('billing_month', $data['billing_month'])
            ->exists();

        if ($exists) {
            return back()->with('error', "An invoice for Flat {$lease->flat?->flat_number} for {$data['billing_month']} already exists.");
        }

        // Fixed by the lease, whatever the form sent
        $rent = $lease->rentFor($data['billing_month']);
        $water = (float) ($data['water_bill'] ?? 0);
        $service = (float) ($data['service_charge'] ?? 0);
        $gas = (float) ($data['gas_bill'] ?? 0);
        $gasType = $data['gas_type'] ?? 'prepaid';
        $electricity = (float) ($data['electricity_bill'] ?? 0);
        $electricityType = $data['electricity_type'] ?? 'prepaid';
        $internet = (float) ($data['internet_bill'] ?? 0);
        $guard = (float) ($data['guard_bill'] ?? 0);
        $other = (float) ($data['other_charges'] ?? 0);
        $advance = (float) ($data['advance_adjustment'] ?? 0);
        $discount = (float) ($data['discount'] ?? 0);

        $totalUtility = $water + $service + $gas + $electricity + $internet + $guard;
        $gross = $rent + $totalUtility + $other;

        if ($discount > $gross) {
            throw ValidationException::withMessages(['discount' => 'The discount is larger than the bill.']);
        }
        if (round($advance + $discount, 2) > round($gross, 2)) {
            throw ValidationException::withMessages(['advance_adjustment' => 'The advance adjustment is larger than the amount left on the bill.']);
        }

        $totalPayable = round($gross - $advance - $discount, 2);

        $attributes = [
            'lease_id' => $lease->id,
            'tenant_id' => $lease->tenant_id,
            'billing_month' => $data['billing_month'],
            'rent_amount' => $rent,
            'water_bill' => $water,
            'service_charge' => $service,
            'gas_bill' => $gas,
            'gas_type' => $gasType,
            'electricity_bill' => $electricity,
            'electricity_type' => $electricityType,
            'internet_bill' => $internet,
            'guard_bill' => $guard,
            'utility_charges' => $totalUtility,
            'other_charges' => $other,
            'other_charges_description' => $data['other_charges_description'] ?? null,
            'advance_adjustment' => $advance,
            'discount' => $discount,
            'total_payable' => $totalPayable,
            'paid_amount' => 0.00,
            'due_date' => $data['due_date'] ?? Carbon::createFromFormat('!Y-m', $data['billing_month'])->startOfMonth()->addDays(6)->toDateString(),
            'status' => RentInvoice::statusFor($totalPayable, 0),
        ];

        try {
            $invoiceNo = DB::transaction(function () use ($attributes, $data, $lease, $advance) {
                if ($advance > 0) {
                    $this->ensureAdvanceAvailable($lease->id, $advance, 'advance_adjustment');
                }

                $invoiceNo = DocumentNumber::next(RentInvoice::class, 'invoice_no', self::invoicePrefix($data['billing_month']), 4);
                RentInvoice::create(['invoice_no' => $invoiceNo] + $attributes);

                return $invoiceNo;
            });
        } catch (UniqueConstraintViolationException) {
            // Another request created it after the check above
            return back()->with('error', "An invoice for Flat {$lease->flat?->flat_number} for {$data['billing_month']} already exists.");
        }

        return redirect()->route('admin.invoices.index')->with('success', "Invoice {$invoiceNo} created successfully.");
    }

    public function generateBatch(BatchGenerateInvoiceRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $billingMonth = $data['billing_month'];
        $dueDate = $data['due_date'];
        $overrideService = isset($data['service_charge'])
            ? (float) $data['service_charge']
            : (isset($data['utility_charges']) ? (float) $data['utility_charges'] : null);
        $other = (float) ($data['other_charges'] ?? 0);

        $activeLeases = Lease::where('status', 'active')->with(['tenant', 'flat', 'renewals'])->get();

        if ($activeLeases->isEmpty()) {
            return back()->with('error', 'No active leases found to generate rent invoices.');
        }

        $createdCount = 0;

        DB::transaction(function () use (
            $activeLeases,
            $billingMonth,
            $dueDate,
            $overrideService,
            $other,
            &$createdCount
        ) {
            foreach ($activeLeases as $lease) {
                // Duplicate invoice prevention
                $exists = RentInvoice::where('lease_id', $lease->id)
                    ->where('billing_month', $billingMonth)
                    ->exists();

                if ($exists) {
                    continue;
                }

                $invoiceNo = DocumentNumber::next(RentInvoice::class, 'invoice_no', self::invoicePrefix($billingMonth), 4);

                $rent = $lease->rentFor($billingMonth);
                $water = (float) ($lease->default_water_bill ?? 0.00);
                $service = $overrideService !== null ? $overrideService : (float) ($lease->default_service_charge ?? 3500.00);
                $gasType = $lease->default_gas_type ?? 'prepaid';
                $electricityType = $lease->default_electricity_type ?? 'prepaid';
                $internet = (float) ($lease->default_internet_bill ?? 0.00);
                $guard = (float) ($lease->default_guard_bill ?? 0.00);

                $totalUtility = $water + $service + $internet + $guard;
                $totalPayable = $rent + $totalUtility + $other;

                RentInvoice::create([
                    'invoice_no' => $invoiceNo,
                    'lease_id' => $lease->id,
                    'tenant_id' => $lease->tenant_id,
                    'billing_month' => $billingMonth,
                    'rent_amount' => $rent,
                    'water_bill' => $water,
                    'service_charge' => $service,
                    'gas_bill' => 0.00,
                    'gas_type' => $gasType,
                    'electricity_bill' => 0.00,
                    'electricity_type' => $electricityType,
                    'internet_bill' => $internet,
                    'guard_bill' => $guard,
                    'utility_charges' => $totalUtility,
                    'other_charges' => $other,
                    'other_charges_description' => null,
                    'advance_adjustment' => 0.00,
                    'discount' => 0.00,
                    'total_payable' => $totalPayable,
                    'paid_amount' => 0.00,
                    'due_date' => $dueDate,
                    'status' => RentInvoice::statusFor($totalPayable, 0),
                ]);

                $createdCount++;
            }
        });

        if ($createdCount === 0) {
            return back()->with('error', "All active leases already have invoices generated for {$billingMonth}.");
        }

        return redirect()->route('admin.invoices.index')->with(
            'success',
            "Generated {$createdCount} new rent invoices for {$billingMonth} successfully."
        );
    }

    public function show(RentInvoice $invoice): Response
    {
        $invoice->load(['tenant', 'lease.flat', 'payments.receivedBy']);

        return Inertia::render('admin/invoices/show', [
            'invoice' => $invoice,
        ]);
    }

    /**
     * Set how much of the lease's advance this invoice uses. Zero removes the adjustment.
     */
    public function adjustAdvance(Request $request, RentInvoice $invoice): RedirectResponse
    {
        $data = $request->validate(['amount' => ['required', 'numeric', 'min:0', 'decimal:0,2']]);
        $amount = (float) $data['amount'];

        DB::transaction(function () use ($invoice, $amount) {
            Lease::whereKey($invoice->lease_id)->lockForUpdate()->firstOrFail();
            $invoice = RentInvoice::whereKey($invoice->id)->lockForUpdate()->firstOrFail();

            $current = (float) $invoice->advance_adjustment;
            $paid = (float) $invoice->paid_amount;
            $beforeAdvance = round((float) $invoice->total_payable + $current, 2);

            if ($amount > round($beforeAdvance - $paid, 2)) {
                throw ValidationException::withMessages([
                    'amount' => 'At most '.number_format($beforeAdvance - $paid, 2).' can be adjusted on this invoice.',
                ]);
            }
            if ($amount > $current) {
                $this->ensureAdvanceAvailable($invoice->lease_id, round($amount - $current, 2), 'amount');
            }

            $totalPayable = round($beforeAdvance - $amount, 2);
            $invoice->update([
                'advance_adjustment' => $amount,
                'total_payable' => $totalPayable,
                'status' => RentInvoice::statusFor($totalPayable, $paid),
            ]);
        });

        return back()->with('success', "Advance adjustment on Invoice {$invoice->invoice_no} updated.");
    }

    /**
     * Call inside a transaction: the lease row stays locked, so two requests cannot spend
     * the same advance.
     */
    private function ensureAdvanceAvailable(int $leaseId, float $amount, string $field): void
    {
        $balance = Lease::whereKey($leaseId)->lockForUpdate()->firstOrFail()->advanceBalance();

        if ($amount > $balance) {
            throw ValidationException::withMessages([
                $field => 'Only '.number_format(max(0, $balance), 2).' of this lease\'s advance is left.',
            ]);
        }
    }

    public function destroy(RentInvoice $invoice): RedirectResponse
    {
        if ($invoice->payments()->exists() || $invoice->paid_amount > 0) {
            return back()->with('error', "Cannot delete Invoice {$invoice->invoice_no} because payments have already been recorded against it.");
        }

        $no = $invoice->invoice_no;
        $invoice->delete();

        return redirect()->route('admin.invoices.index')->with('success', "Invoice {$no} deleted successfully.");
    }

    private static function invoicePrefix(string $billingMonth): string
    {
        return 'INV-'.str_replace('-', '', $billingMonth).'-';
    }
}
