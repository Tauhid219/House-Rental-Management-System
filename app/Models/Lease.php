<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use App\Models\Concerns\HasDocuments;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lease extends Model
{
    use Auditable, HasDocuments, HasFactory;

    protected $fillable = [
        'tenant_id',
        'flat_id',
        'start_date',
        'end_date',
        'agreed_monthly_rent',
        'default_water_bill',
        'default_service_charge',
        'default_gas_type',
        'default_electricity_type',
        'default_internet_bill',
        'default_guard_bill',
        'advance_paid',
        'status',
    ];

    /** Unused: the deposit and the advance are the same money, kept in advance_paid. */
    protected $hidden = ['security_deposit'];

    protected $casts = [
        'start_date' => 'date:Y-m-d',
        'end_date' => 'date:Y-m-d',
        'agreed_monthly_rent' => 'decimal:2',
        'default_water_bill' => 'decimal:2',
        'default_service_charge' => 'decimal:2',
        'default_internet_bill' => 'decimal:2',
        'default_guard_bill' => 'decimal:2',
        'advance_paid' => 'decimal:2',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function flat(): BelongsTo
    {
        return $this->belongsTo(Flat::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(RentInvoice::class);
    }

    public function renewals(): HasMany
    {
        return $this->hasMany(LeaseRenewal::class)->orderBy('rent_from')->orderBy('id');
    }

    /** The rent of a billing month (Y-m): a renewal's new rent starts only from its own month. */
    public function rentFor(string $billingMonth): float
    {
        $upcoming = $this->renewals->first(fn (LeaseRenewal $renewal) => $renewal->rent_from > $billingMonth);

        return (float) ($upcoming?->previous_rent ?? $this->agreed_monthly_rent);
    }

    /** This month's rent. After a renewal, agreed_monthly_rent may hold a rent that starts later. */
    public function getCurrentRentAttribute(): float
    {
        return $this->rentFor(now()->format('Y-m'));
    }

    public static function totalCurrentRent(): float
    {
        return (float) static::active()->with('renewals')->get()->sum('current_rent');
    }

    public function advanceInvoices(): HasMany
    {
        return $this->hasMany(AdvanceInvoice::class);
    }

    public function advanceRefunds(): HasMany
    {
        return $this->hasMany(AdvanceRefund::class);
    }

    /**
     * Advance received, less what has been adjusted against invoices and refunded. Derived
     * from those records each time, so it cannot drift from them. Lock the lease row before
     * acting on the result.
     *
     * @return array{received: float, adjusted: float, refunded: float, balance: float}
     */
    public function advanceSummary(): array
    {
        $received = (float) $this->advance_paid;
        $adjusted = (float) $this->invoices()->sum('advance_adjustment');
        $refunded = (float) $this->advanceRefunds()->notVoided()->sum('amount');

        return [
            'received' => $received,
            'adjusted' => $adjusted,
            'refunded' => $refunded,
            'balance' => round($received - $adjusted - $refunded, 2),
        ];
    }

    public function advanceBalance(): float
    {
        return $this->advanceSummary()['balance'];
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /** Active leases that end within this many days, or whose end has already passed. */
    public function scopeEndingWithin($query, int $days)
    {
        return $query->active()->whereDate('end_date', '<=', today()->addDays($days)->toDateString());
    }
}
