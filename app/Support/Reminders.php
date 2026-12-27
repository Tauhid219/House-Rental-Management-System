<?php

namespace App\Support;

use App\Models\Lease;
use App\Models\Notice;
use App\Models\Reminder;
use App\Models\RentInvoice;
use App\Models\Tenant;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

/**
 * Sends tenants reminders about unpaid bills and ending leases, as notices in their portal.
 * Each stage lasts several days, so that a missed run is made up for.
 */
class Reminders
{
    /** Safe to run again: each reminder is sent once. Returns how many were sent. */
    public static function send(): int
    {
        return self::sendForBills() + self::sendForLeases();
    }

    private static function sendForBills(): int
    {
        $sent = 0;
        $bills = RentInvoice::with('tenant.user')
            ->where('status', '!=', 'paid')
            ->whereDate('due_date', '>=', today()->subDays(16)->toDateString())
            ->whereDate('due_date', '<=', today()->addDays(2)->toDateString())
            ->orderBy('id')
            ->get();

        foreach ($bills as $bill) {
            $daysLate = (int) $bill->due_date->diffInDays(today());
            $stage = match (true) {
                $daysLate >= 10 => 'second',
                $daysLate >= 3 => 'first',
                $daysLate <= 0 => 'before',
                default => null, // 1 or 2 days late
            };

            if ($stage !== null) {
                $sent += self::sendOnce($bill->tenant, "bill:{$bill->id}:{$stage}", ['invoice_id' => $bill->id], 'বিলের রিমাইন্ডার', self::billText($bill, $stage));
            }
        }

        return $sent;
    }

    private static function sendForLeases(): int
    {
        $sent = 0;

        foreach (Lease::endingWithin(60)->whereDate('end_date', '>=', today()->toDateString())->with(['tenant.user', 'flat'])->orderBy('id')->get() as $lease) {
            $end = $lease->end_date->toDateString();
            $stage = today()->diffInDays($lease->end_date) <= 30 ? 'second' : 'first';

            $sent += self::sendOnce(
                $lease->tenant,
                "lease:{$lease->id}:{$end}:{$stage}",
                ['lease_id' => $lease->id, 'lease_end_date' => $end],
                'চুক্তির মেয়াদের রিমাইন্ডার',
                "ফ্ল্যাট {$lease->flat->flat_number}-এর ভাড়ার চুক্তির মেয়াদ ".BanglaDate::full($lease->end_date).' পর্যন্ত। চুক্তি নবায়ন করতে চাইলে অফিসে যোগাযোগ করুন।',
            );
        }

        return $sent;
    }

    /** Without the amount: the text stays as it is, but a part payment changes what is owed. */
    private static function billText(RentInvoice $bill, string $stage): string
    {
        $month = BanglaDate::month(Carbon::createFromFormat('!Y-m', $bill->billing_month));
        $dueDate = self::dueDateText($bill->due_date, $stage);
        $text = "{$month} মাসের বিল এখনো পুরো পরিশোধ হয়নি। {$dueDate} এখন কত বাকি, বিলের পাতায় দেখুন।";

        return $stage === 'second' ? "{$text} কোনো সমস্যা থাকলে অফিসে যোগাযোগ করুন।" : $text;
    }

    private static function dueDateText(CarbonInterface $date, string $stage): string
    {
        return $stage === 'before'
            ? 'পরিশোধের শেষ তারিখ '.BanglaDate::full($date).'।'
            : 'পরিশোধের শেষ তারিখ ছিল '.BanglaDate::full($date).'।';
    }

    /** @param  array<string, mixed>  $subject  what the reminder is about */
    private static function sendOnce(Tenant $tenant, string $key, array $subject, string $title, string $body): int
    {
        if (! $tenant->user?->hasPortalAccess()) {
            return 0;
        }

        $notice = DB::transaction(function () use ($tenant, $key, $subject, $title, $body) {
            $reminder = Reminder::createOrFirst(['key' => $key], $subject);

            if (! $reminder->wasRecentlyCreated) {
                return null;
            }

            $notice = Notice::create(['tenant_id' => $tenant->id, 'title' => $title, 'body' => $body]);
            $reminder->update(['notice_id' => $notice->id]);

            return $notice;
        });

        if ($notice === null) {
            return 0;
        }

        NoticePush::send($notice);

        return 1;
    }
}
