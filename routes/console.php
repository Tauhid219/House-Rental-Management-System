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
