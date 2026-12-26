<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use App\Models\Concerns\Voidable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdvanceRefund extends Model
{
    use Auditable, Voidable;

    protected $fillable = [
        'refund_no',
        'lease_id',
        'amount',
        'payment_method',
        'transaction_id',
        'refund_date',
        'refunded_by_user_id',
        'notes',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'refund_date' => 'date:Y-m-d',
        'voided_at' => 'datetime',
    ];

    public function lease(): BelongsTo
    {
        return $this->belongsTo(Lease::class);
    }

    public function refundedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'refunded_by_user_id');
    }
}
