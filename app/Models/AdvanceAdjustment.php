<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One change to the advance used on an invoice, written by RentInvoice. The amount is the
 * difference, negative when an adjustment is lowered, so each month's income stays as it was.
 */
class AdvanceAdjustment extends Model
{
    protected $fillable = [
        'invoice_id',
        'amount',
        'adjusted_on',
        'adjusted_by_user_id',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'adjusted_on' => 'date:Y-m-d',
    ];

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(RentInvoice::class, 'invoice_id');
    }
}
