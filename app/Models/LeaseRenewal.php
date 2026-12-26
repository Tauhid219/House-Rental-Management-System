<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** The terms a lease had before a renewal, and what they became. */
class LeaseRenewal extends Model
{
    use Auditable;

    protected $fillable = [
        'lease_id',
        'previous_end_date',
        'end_date',
        'previous_rent',
        'monthly_rent',
        'rent_from',
        'notes',
        'renewed_by_user_id',
    ];

    protected $casts = [
        'previous_end_date' => 'date:Y-m-d',
        'end_date' => 'date:Y-m-d',
        'previous_rent' => 'decimal:2',
        'monthly_rent' => 'decimal:2',
    ];

    public function lease(): BelongsTo
    {
        return $this->belongsTo(Lease::class);
    }

    public function renewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'renewed_by_user_id');
    }
}
