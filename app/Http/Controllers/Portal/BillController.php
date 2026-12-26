<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\RentInvoice;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BillController extends Controller
{
    private const LINES = [
        'rent' => 'rent_amount',
        'water' => 'water_bill',
        'service' => 'service_charge',
        'gas' => 'gas_bill',
        'electricity' => 'electricity_bill',
        'internet' => 'internet_bill',
        'guard' => 'guard_bill',
    ];

    public function index(Request $request): Response
    {
        return Inertia::render('portal/bills/index', [
            'bills' => $request->user()->tenant->invoices()->orderByDesc('billing_month')->get()->map(self::summary(...)),
        ]);
    }

    public function show(Request $request, int $invoice): Response
    {
        $invoice = $request->user()->tenant->invoices()->with('lease.flat')->findOrFail($invoice);

        return Inertia::render('portal/bills/show', [
            'bill' => [
                'number' => $invoice->invoice_no,
                'month' => $invoice->billing_month,
                'flat' => $invoice->lease?->flat?->flat_number,
                'due_date' => $invoice->due_date?->toDateString(),
                'status' => $invoice->status,
                'lines' => self::lines($invoice),
                'other_description' => $invoice->other_charges_description,
                'total' => (float) $invoice->total_payable,
                'paid' => (float) $invoice->paid_amount,
                'due' => $invoice->due_amount,
                'payments' => $invoice->payments()->notVoided()->orderBy('payment_date')->orderBy('id')->get()->map(fn (Payment $payment) => [
                    'id' => $payment->id,
                    'date' => $payment->payment_date->toDateString(),
                    'amount' => (float) $payment->amount_paid,
                ]),
            ],
        ]);
    }

    /** @return array{id: int, month: string, total: float, due: float, status: string} */
    public static function summary(RentInvoice $invoice): array
    {
        return [
            'id' => $invoice->id,
            'month' => $invoice->billing_month,
            'total' => (float) $invoice->total_payable,
            'due' => $invoice->due_amount,
            'status' => $invoice->status,
        ];
    }

    /** @return list<array{type: string, amount: float}> the lines that are not zero; they add up to the total */
    private static function lines(RentInvoice $invoice): array
    {
        $amounts = array_map(fn (string $column) => (float) $invoice->$column, self::LINES);

        // Early invoices have a utility total without its parts
        $amounts['utility'] = round((float) $invoice->utility_charges - (array_sum($amounts) - $amounts['rent']), 2);
        $amounts['other'] = (float) $invoice->other_charges;
        $amounts['discount'] = -(float) $invoice->discount;
        $amounts['advance'] = -(float) $invoice->advance_adjustment;

        return collect($amounts)
            ->filter(fn (float $amount) => $amount != 0)
            ->map(fn (float $amount, string $type) => ['type' => $type, 'amount' => $amount])
            ->values()
            ->all();
    }
}
