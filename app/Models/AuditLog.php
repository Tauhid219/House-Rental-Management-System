<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Auth;

/** Who changed what and when. Entries are only ever added; nothing in the portal edits them. */
class AuditLog extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = [
        'user_id',
        'user_name',
        'action',
        'subject_type',
        'subject_id',
        'subject_label',
        'changes',
    ];

    protected $casts = [
        'changes' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @param  array<string, array{old: mixed, new: mixed}>|null  $changes */
    public static function record(string $action, Model $subject, string $label, ?array $changes = null): void
    {
        $user = Auth::user();

        static::create([
            'user_id' => $user?->exists ? $user->id : null, // people can delete their own account
            'user_name' => $user?->name, // kept if the account is deleted later
            'action' => $action,
            'subject_type' => class_basename($subject),
            'subject_id' => $subject->getKey(),
            'subject_label' => mb_substr($label, 0, 255),
            'changes' => $changes ?: null,
        ]);
    }
}
