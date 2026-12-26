<?php

namespace App\Console\Commands;

use App\Models\RentInvoice;
use App\Support\MonthlyBilling;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class GenerateMonthlyInvoices extends Command
{
    protected $signature = 'invoices:generate-monthly';

    protected $description = 'Create this month\'s rent invoices for all active leases (runs by itself on the 1st)';

    public function handle(): int
    {
        $month = now()->format('Y-m');
        $result = MonthlyBilling::generate($month, RentInvoice::defaultDueDate($month));

        Log::info('Monthly rent invoices generated', ['month' => $month] + $result);

        $this->info("Created {$result['created']} rent invoices for {$month}.");
        if ($result['metered'] !== []) {
            $this->warn('Create these by hand, with the meter reading: Flat '.implode(', ', $result['metered']).'.');
        }

        return self::SUCCESS;
    }
}
