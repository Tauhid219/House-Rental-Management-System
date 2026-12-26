<?php

namespace App\Support;

use App\Models\Lease;
use App\Models\RentInvoice;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/** Creates a month's rent invoices for the active leases, for the batch button and the scheduler. */
class MonthlyBilling
{
    /**
     * Leases that already have an invoice for the month are skipped, so it is safe to run again.
     *
     * @param  float|null  $serviceCharge  replaces each lease's own service charge
     * @return array{created: int, metered: list<string>} metered: flats left for a manual
     *                                                    invoice, because their gas or electricity needs a meter reading
     */
    public static function generate(string $billingMonth, string $dueDate, ?float $serviceCharge = null, float $otherCharges = 0): array
    {
        $monthEnd = Carbon::createFromFormat('!Y-m', $billingMonth)->endOfMonth()->toDateString();

        // Retried, because the scheduler and the button may run at the same moment
        return DB::transaction(function () use ($billingMonth, $dueDate, $serviceCharge, $otherCharges, $monthEnd) {
            $result = ['created' => 0, 'metered' => []];

            $leases = Lease::active()
                ->whereDate('start_date', '<=', $monthEnd)
                ->whereDoesntHave('invoices', fn ($query) => $query->where('billing_month', $billingMonth))
                ->with(['flat', 'renewals'])
                ->get();

            foreach ($leases as $lease) {
                if ($lease->default_gas_type === 'billed' || $lease->default_electricity_type === 'billed') {
                    $result['metered'][] = $lease->flat->flat_number;

                    continue;
                }

                self::createInvoice($lease, $billingMonth, $dueDate, $serviceCharge, $otherCharges);
                $result['created']++;
            }

            return $result;
        }, attempts: 3);
    }

    private static function createInvoice(Lease $lease, string $billingMonth, string $dueDate, ?float $serviceCharge, float $otherCharges): void
    {
        $rent = $lease->rentFor($billingMonth);
        $water = (float) ($lease->default_water_bill ?? 0.00);
        $service = $serviceCharge ?? (float) ($lease->default_service_charge ?? 3500.00);
        $internet = (float) ($lease->default_internet_bill ?? 0.00);
        $guard = (float) ($lease->default_guard_bill ?? 0.00);

        $totalUtility = $water + $service + $internet + $guard;
        $totalPayable = $rent + $totalUtility + $otherCharges;

        RentInvoice::create([
            'invoice_no' => DocumentNumber::next(RentInvoice::class, 'invoice_no', RentInvoice::numberPrefix($billingMonth), 4),
            'lease_id' => $lease->id,
            'tenant_id' => $lease->tenant_id,
            'billing_month' => $billingMonth,
            'rent_amount' => $rent,
            'water_bill' => $water,
            'service_charge' => $service,
            'gas_bill' => 0.00,
            'gas_type' => 'prepaid',
            'electricity_bill' => 0.00,
            'electricity_type' => 'prepaid',
            'internet_bill' => $internet,
            'guard_bill' => $guard,
            'utility_charges' => $totalUtility,
            'other_charges' => $otherCharges,
            'other_charges_description' => null,
            'advance_adjustment' => 0.00,
            'discount' => 0.00,
            'total_payable' => $totalPayable,
            'paid_amount' => 0.00,
            'due_date' => $dueDate,
            'status' => RentInvoice::statusFor($totalPayable, 0),
        ]);
    }
}
