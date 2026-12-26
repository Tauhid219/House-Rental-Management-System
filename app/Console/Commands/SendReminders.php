<?php

namespace App\Console\Commands;

use App\Support\Reminders;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class SendReminders extends Command
{
    protected $signature = 'reminders:send';

    protected $description = 'Remind tenants of unpaid bills and ending leases in their portal (runs by itself every day)';

    public function handle(): int
    {
        $sent = Reminders::send();

        Log::info('Reminders sent', ['count' => $sent]);
        $this->info("Sent {$sent} reminders.");

        return self::SUCCESS;
    }
}
