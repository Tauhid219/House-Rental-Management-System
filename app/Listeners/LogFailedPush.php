<?php

namespace App\Listeners;

use Illuminate\Support\Facades\Log;
use NotificationChannels\WebPush\Events\NotificationFailed;

/** Without the device's address, because whoever has the address can reach the device. */
class LogFailedPush
{
    public function handle(NotificationFailed $event): void
    {
        if ($event->report->isSubscriptionExpired()) {
            return; // the device is gone and has been deleted
        }

        Log::warning('A push notification was not delivered', [
            'service' => parse_url($event->subscription->endpoint, PHP_URL_HOST),
            'status' => $event->report->getResponse()?->getStatusCode(),
            'reason' => str_replace($event->subscription->endpoint, '[address]', $event->report->getReason()),
        ]);
    }
}
