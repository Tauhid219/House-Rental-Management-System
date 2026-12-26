<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Query\Builder as QueryBuilder;

/** An automatic reminder that was sent: about a bill (invoice_id) or a lease's end (lease_id). */
class Reminder extends Model
{
    protected $fillable = ['key', 'notice_id', 'invoice_id', 'lease_id', 'lease_end_date'];

    protected $casts = ['lease_end_date' => 'date:Y-m-d'];

    public function notice(): BelongsTo
    {
        return $this->belongsTo(Notice::class);
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(RentInvoice::class, 'invoice_id');
    }

    public function lease(): BelongsTo
    {
        return $this->belongsTo(Lease::class);
    }

    /** Still true: money is owed or the lease still ends that day, and no later reminder replaced it. */
    public function scopeCurrent(Builder $query): Builder
    {
        return $query
            ->where(fn (Builder $query) => $query
                ->whereHas('invoice', fn (Builder $query) => $query->where('status', '!=', 'paid'))
                ->orWhereHas('lease', fn (Builder $query) => $query->active()->whereColumn('leases.end_date', 'reminders.lease_end_date')))
            ->whereNotExists(fn (QueryBuilder $query) => $query
                ->from('reminders as later')
                ->whereColumn('later.id', '>', 'reminders.id')
                ->where(fn (QueryBuilder $query) => $query
                    ->whereColumn('later.invoice_id', 'reminders.invoice_id')
                    ->orWhere(fn (QueryBuilder $query) => $query
                        ->whereColumn('later.lease_id', 'reminders.lease_id')
                        ->whereColumn('later.lease_end_date', 'reminders.lease_end_date'))));
    }
}
