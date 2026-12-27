<?php

namespace App\Notifications;

use App\Models\Notice;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/** Tells a tenant's phone about a notice. The lock screen shows its title, not its text. */
class NoticePublished extends Notification implements ShouldQueue
{
    use Queueable;

    private const KEEP_FOR = 3 * 24 * 60 * 60; // seconds, while the phone is off

    /** The id only, because the notice may be deleted before the queue gets here. */
    public function __construct(public int $noticeId) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return [WebPushChannel::class];
    }

    /** Asked when the queue gets here: the bill may be paid by now, or the access turned off. */
    public function shouldSend(User $user, string $channel): bool
    {
        return $user->hasPortalAccess()
            && ! $user->must_change_password
            && $user->tenant !== null
            && Notice::visibleTo($user->tenant)->whereKey($this->noticeId)->exists();
    }

    public function toWebPush(object $notifiable): WebPushMessage
    {
        return (new WebPushMessage)
            ->title(Notice::findOrFail($this->noticeId)->title)
            ->body('দেখতে চাপুন')
            ->lang('bn')
            ->icon('/portal-icon-192.png')
            ->tag("notice-{$this->noticeId}")
            ->options(['TTL' => self::KEEP_FOR]);
    }
}
