<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePaymentRequest;
use App\Http\Requests\Admin\VoidRecordRequest;
use App\Models\Payment;
use App\Models\RentInvoice;
use App\Models\Tenant;
use App\Support\DocumentNumber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Payment::query()->with(['invoice.tenant:id,name,phone', 'lease:id,flat_id', 'lease.flat:id,flat_number,floor', 'receivedBy:id,name']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('payment_no', 'like', "%{$search}%")
                    ->orWhere('transaction_id', 'like', "%{$search}%")
                    ->orWhereHas('invoice.tenant', function ($t) use ($search) {
                        $t->where('name', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    })
                    ->orWhereHas('lease.flat', function ($f) use ($search) {
                        $f->where('flat_number', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('payment_method') && $request->input('payment_method') !== 'all') {
            $query->where('payment_method', $request->input('payment_method'));
        }

        $payments = $query->latest('payment_date')->latest('id')->paginate(10)->withQueryString();

        $totalCollected = Payment::notVoided()->sum('amount_paid');
        $cashCollected = Payment::notVoided()->where('payment_method', 'cash')->sum('amount_paid');
        $digitalCollected = Payment::notVoided()->whereIn('payment_method', ['bank', 'bkash', 'nagad'])->sum('amount_paid');

        $stats = [
            'total_payments_count' => Payment::notVoided()->count(),
            'total_collected' => (float) $totalCollected,
            'cash_collected' => (float) $cashCollected,
            'digital_collected' => (float) $digitalCollected,
        ];

        return Inertia::render('admin/payments/index', [
            'payments' => $payments,
            'filters' => $request->only(['search', 'payment_method']),
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $preselectedInvoiceId = $request->input('invoice_id');

        $dueInvoices = RentInvoice::whereIn('status', ['unpaid', 'partially_paid'])
            ->with(['tenant:id,name', 'lease:id,flat_id', 'lease.flat:id,flat_number,floor'])
            ->orderBy('due_date', 'asc')
            ->get();

        return Inertia::render('admin/payments/create', [
            'dueInvoices' => $dueInvoices,
            'preselectedInvoiceId' => $preselectedInvoiceId ? (int) $preselectedInvoiceId : null,
            'today' => now()->toDateString(),
        ]);
    }

    public function store(StorePaymentRequest $request): RedirectResponse
    {
        $data = $request->validated();

        [$invoice, $payment] = DB::transaction(function () use ($data) {
            /** @var RentInvoice $invoice */
            $invoice = RentInvoice::where('id', $data['invoice_id'])->lockForUpdate()->firstOrFail();

            // Re-check the balance under the row lock so two concurrent collections
            // cannot together exceed what is owed on the invoice.
            $due = round((float) $invoice->total_payable - (float) $invoice->paid_amount, 2);
            if ((float) $data['amount_paid'] > $due) {
                throw ValidationException::withMessages([
                    'amount_paid' => $due > 0
                        ? 'Amount exceeds the outstanding due of '.number_format($due, 2).' for invoice '.$invoice->invoice_no.'.'
                        : 'Invoice '.$invoice->invoice_no.' is already fully paid.',
                ]);
            }

            $paymentNo = DocumentNumber::next(Payment::class, 'payment_no', 'PAY-'.now()->format('Ym').'-', 5);

            $payment = Payment::create([
                'payment_no' => $paymentNo,
                'invoice_id' => $invoice->id,
                'lease_id' => $invoice->lease_id,
                'amount_paid' => $data['amount_paid'],
                'payment_method' => $data['payment_method'],
                'transaction_id' => $data['transaction_id'] ?? null,
                'payment_date' => $data['payment_date'],
                'received_by_user_id' => Auth::id(),
                'notes' => $data['notes'] ?? null,
            ]);

            // Synchronize Invoice Paid Amount & Status
            $newPaid = (float) $invoice->paid_amount + (float) $data['amount_paid'];

            $invoice->update([
                'paid_amount' => $newPaid,
                'status' => RentInvoice::statusFor((float) $invoice->total_payable, $newPaid),
            ]);

            return [$invoice, $payment];
        });

        return redirect()->route('admin.payments.receipt', $payment->id)->with(
            'success',
            "Payment recorded successfully. Receipt generated for Invoice {$invoice->invoice_no}."
        );
    }

    /**
     * Cancel a payment recorded by mistake and reopen its invoice. The record is kept.
     */
    public function void(VoidRecordRequest $request, Payment $payment): RedirectResponse
    {
        $voided = DB::transaction(function () use ($request, $payment) {
            // Same lock as collecting a payment: the invoice first
            $invoice = $payment->invoice_id
                ? RentInvoice::whereKey($payment->invoice_id)->lockForUpdate()->firstOrFail()
                : null;
            $payment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($payment->isVoided()) {
                return false;
            }

            $payment->markVoided($request->user(), $request->validated('void_reason'));

            if ($invoice) {
                $paid = max(0, round((float) $invoice->paid_amount - (float) $payment->amount_paid, 2));
                $invoice->update([
                    'paid_amount' => $paid,
                    'status' => RentInvoice::statusFor((float) $invoice->total_payable, $paid),
                ]);
            }

            return true;
        });

        return $voided
            ? back()->with('success', "Payment {$payment->payment_no} voided. The amount is due again.")
            : back()->with('error', "Payment {$payment->payment_no} is already voided.");
    }

    public function receipt(Request $request, Payment $payment): Response
    {
        $payment->load([
            'invoice.tenant:'.Tenant::receiptColumns($request->user()),
            'lease:id,flat_id',
            'lease.flat:id,flat_number,floor',
            'receivedBy:id,name',
            'voidedBy:id,name',
        ]);

        return Inertia::render('admin/payments/receipt', [
            'payment' => $payment,
        ]);
    }
}
