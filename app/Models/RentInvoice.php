<?php

namespace App\Models;

use App\Helpers\NumberToWordsHelper;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Auth;

class RentInvoice extends Model
{
    use Auditable, HasFactory;

    protected $fillable = [
        'invoice_no',
        'lease_id',
        'tenant_id',
        'billing_month',
        'rent_amount',
        'water_bill',
        'service_charge',
        'gas_bill',
        'gas_type',
        'electricity_bill',
        'electricity_type',
        'internet_bill',
        'guard_bill',
        'utility_charges',
        'other_charges',
        'other_charges_description',
        'discount',
        'advance_adjustment',
        'total_payable',
        'paid_amount',
        'due_date',
        'status',
    ];

    protected $casts = [
        'rent_amount' => 'decimal:2',
        'water_bill' => 'decimal:2',
        'service_charge' => 'decimal:2',
        'gas_bill' => 'decimal:2',
        'electricity_bill' => 'decimal:2',
        'internet_bill' => 'decimal:2',
        'guard_bill' => 'decimal:2',
        'utility_charges' => 'decimal:2',
        'other_charges' => 'decimal:2',
        'discount' => 'decimal:2',
        'advance_adjustment' => 'decimal:2',
        'total_payable' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'due_date' => 'date:Y-m-d',
    ];

    protected $appends = ['due_amount', 'total_in_words'];

    protected static function booted(): void
    {
        // Every change to the advance used is dated, because that is the day it becomes income
        static::saved(function (RentInvoice $invoice) {
            $change = round((float) $invoice->advance_adjustment - (float) $invoice->getOriginal('advance_adjustment'), 2);

            if ($change != 0) {
                $invoice->advanceAdjustments()->create([
                    'amount' => $change,
                    'adjusted_on' => now()->toDateString(),
                    'adjusted_by_user_id' => Auth::id(),
                ]);
            }
        });
    }

    public function getDueAmountAttribute(): float
    {
        return max(0, (float) ($this->total_payable - $this->paid_amount));
    }

    public function getTotalInWordsAttribute(): string
    {
        return NumberToWordsHelper::toWords((float) $this->total_payable);
    }

    /** The status that follows from the amounts; an invoice with nothing left to pay is paid. */
    public static function statusFor(float $totalPayable, float $paidAmount): string
    {
        return match (true) {
            round($paidAmount, 2) >= round($totalPayable, 2) => 'paid',
            $paidAmount > 0 => 'partially_paid',
            default => 'unpaid',
        };
    }

    /** The start of every invoice number of a billing month (Y-m), e.g. INV-202610- */
    public static function numberPrefix(string $billingMonth): string
    {
        return 'INV-'.str_replace('-', '', $billingMonth).'-';
    }

    /** Rent is due on the 7th of its billing month (Y-m). */
    public static function defaultDueDate(string $billingMonth): string
    {
        return $billingMonth.'-07';
    }

    public function lease(): BelongsTo
    {
        return $this->belongsTo(Lease::class);
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function advanceAdjustments(): HasMany
    {
        return $this->hasMany(AdvanceAdjustment::class, 'invoice_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'invoice_id');
    }
}
