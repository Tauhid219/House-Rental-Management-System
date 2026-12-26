<?php

namespace App\Models;

use App\Helpers\NumberToWordsHelper;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdvanceInvoice extends Model
{
    use Auditable, HasFactory;

    protected $fillable = [
        'advance_no',
        'lease_id',
        'tenant_id',
        'flat_id',
        'amount',
        'payment_method',
        'transaction_id',
        'payment_date',
        'electricity_meter_no',
        'electricity_card_no',
        'water_meter_no',
        'gas_meter_no',
        'gas_card_no',
        'received_by_user_id',
        'notes',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'payment_date' => 'date:Y-m-d',
    ];

    protected $appends = ['amount_in_words'];

    public function getAmountInWordsAttribute(): string
    {
        return NumberToWordsHelper::toWords((float) $this->amount);
    }

    public function lease(): BelongsTo
    {
        return $this->belongsTo(Lease::class);
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function flat(): BelongsTo
    {
        return $this->belongsTo(Flat::class);
    }

    public function receivedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'received_by_user_id');
    }
}
