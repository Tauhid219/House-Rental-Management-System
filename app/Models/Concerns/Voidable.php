<?php

namespace App\Models\Concerns;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Money records are never edited or deleted. A mistaken one is voided: it stays on file with
 * who voided it and why, and no longer counts towards any total.
 */
trait Voidable
{
    public function scopeNotVoided(Builder $query): Builder
    {
        return $query->whereNull($this->qualifyColumn('voided_at'));
    }

    public function isVoided(): bool
    {
        return $this->voided_at !== null;
    }

    public function markVoided(User $by, string $reason): void
    {
        $this->forceFill([
            'voided_at' => now(),
            'voided_by_user_id' => $by->id,
            'void_reason' => $reason,
        ])->save();
    }

    public function voidedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'voided_by_user_id');
    }
}
