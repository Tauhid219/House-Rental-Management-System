<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\AdvanceInvoice;
use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Rent payments and advance receipts. Who received the money and the office's notes are never sent. */
class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $tenant = $request->user()->tenant;

        $payments = $tenant->payments()->notVoided()->with('invoice:id,billing_month')->get()->toBase()
            ->map(fn (Payment $payment) => [
                'type' => 'rent',
                'id' => $payment->id,
                'date' => $payment->payment_date->toDateString(),
                'amount' => (float) $payment->amount_paid,
                'method' => $payment->payment_method,
                'month' => $payment->invoice->billing_month,
            ]);

        $advances = $tenant->advanceInvoices()->get()->toBase()
            ->map(fn (AdvanceInvoice $advance) => [
                'type' => 'advance',
                'id' => $advance->id,
                'date' => $advance->payment_date->toDateString(),
                'amount' => (float) $advance->amount,
                'method' => $advance->payment_method,
                'month' => null,
            ]);

        return Inertia::render('portal/payments/index', [
            'payments' => $payments->concat($advances)->sortBy([['date', 'desc'], ['id', 'desc']])->values(),
        ]);
    }

    public function show(Request $request, int $payment): Response
    {
        $tenant = $request->user()->tenant;
        $payment = $tenant->payments()->notVoided()->with(['invoice', 'lease.flat'])->findOrFail($payment);

        return Inertia::render('portal/payments/receipt', [
            'receipt' => [
                'type' => 'rent',
                'number' => $payment->payment_no,
                'date' => $payment->payment_date->toDateString(),
                'tenant' => $tenant->name,
                'flat' => $payment->lease?->flat?->flat_number,
                'bill_number' => $payment->invoice->invoice_no,
                'month' => $payment->invoice->billing_month,
                'amount' => (float) $payment->amount_paid,
                'method' => $payment->payment_method,
                'transaction_id' => $payment->transaction_id,
            ],
        ]);
    }

    public function showAdvance(Request $request, int $advance): Response
    {
        $tenant = $request->user()->tenant;
        $advance = $tenant->advanceInvoices()->with('flat')->findOrFail($advance);

        return Inertia::render('portal/payments/receipt', [
            'receipt' => [
                'type' => 'advance',
                'number' => $advance->advance_no,
                'date' => $advance->payment_date->toDateString(),
                'tenant' => $tenant->name,
                'flat' => $advance->flat?->flat_number,
                'bill_number' => null,
                'month' => null,
                'amount' => (float) $advance->amount,
                'method' => $advance->payment_method,
                'transaction_id' => $advance->transaction_id,
            ],
        ]);
    }
}
