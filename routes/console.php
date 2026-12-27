<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Once a month, not daily: a daily run would bring back invoices that staff deleted on purpose
Schedule::command('invoices:generate-monthly')->monthlyOn(1, '06:00')->withoutOverlapping();

Schedule::command('reminders:send')->dailyAt('10:00')->withoutOverlapping();

// After the reminders, so that their push goes out in the same minute. The lock ends after 5
// minutes, or a run that was cut off would stop the queue for a day.
Schedule::command('queue:work --stop-when-empty --max-time=50')->everyMinute()->withoutOverlapping(5);
