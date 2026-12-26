<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/** A message to one tenant, or to everyone when tenant_id is null. */
class Notice extends Model
{
    use Auditable;

    protected $fillable = ['tenant_id', 'title', 'body', 'created_by_user_id'];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    /** The tenants who have read it. */
    public function reads(): BelongsToMany
    {
        return $this->belongsToMany(Tenant::class, 'notice_reads')->withPivot('read_at');
    }

    /** Set when the notice was sent automatically. */
    public function reminder(): HasOne
    {
        return $this->hasOne(Reminder::class);
    }

    /**
     * Notices to everyone reach current tenants, from the day they were registered. Reminders
     * that no longer apply are left out.
     */
    public function scopeVisibleTo(Builder $query, Tenant $tenant): Builder
    {
        return $query->where(function (Builder $query) use ($tenant) {
            $query->where('tenant_id', $tenant->id);

            if ($tenant->status === 'active') {
                $query->orWhere(fn (Builder $query) => $query
                    ->whereNull('tenant_id')
                    ->when($tenant->created_at, fn (Builder $query, $since) => $query->where('created_at', '>=', $since->copy()->startOfDay())));
            }
        })->where(fn (Builder $query) => $query
            ->whereDoesntHave('reminder')
            ->orWhereHas('reminder', fn (Builder $query) => $query->current()));
    }

    public function scopeUnreadBy(Builder $query, Tenant $tenant): Builder
    {
        return $query->visibleTo($tenant)->whereDoesntHave('reads', fn (Builder $query) => $query->whereKey($tenant->id));
    }
}
