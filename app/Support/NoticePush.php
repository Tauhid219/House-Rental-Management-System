<?php

namespace App\Support;

use App\Models\Notice;
use App\Models\User;
use App\Notifications\NoticePublished;
use Illuminate\Support\Facades\Notification;

/** Pushes a notice to the phones of the tenants who can see it and have allowed push. */
class NoticePush
{
    /** The key browsers need to subscribe, or null when push is not set up on this server. */
    public static function publicKey(): ?string
    {
        return filled(config('webpush.vapid.private_key')) ? (config('webpush.vapid.public_key') ?: null) : null;
    }

    /** Only puts it in the queue. Call after the notice is saved, outside a transaction. */
    public static function send(Notice $notice): void
    {
        if (self::publicKey() === null) {
            return;
        }

        $push = new NoticePublished($notice->id);
        $users = User::has('pushSubscriptions')
            ->when($notice->tenant_id, fn ($query, int $tenantId) => $query->whereRelation('tenant', 'tenants.id', $tenantId))
            ->with('tenant')
            ->get()
            ->filter(fn (User $user) => $push->shouldSend($user, 'webpush'));

        Notification::send($users, $push);
    }
}
