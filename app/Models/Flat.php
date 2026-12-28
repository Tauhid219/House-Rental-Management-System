<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Flat extends Model
{
    use Auditable, HasFactory;

    /**
     * Utility meter and card identifiers: needed in the admin portal, never on public pages.
     */
    public const PRIVATE_ATTRIBUTES = [
        'electricity_meter_no',
        'electricity_card_no',
        'water_meter_no',
        'gas_meter_no',
        'gas_card_no',
    ];

    protected $fillable = [
        'flat_number',
        'floor',
        'size_sqft',
        'bedrooms',
        'bathrooms',
        'balconies',
        'electricity_meter_no',
        'electricity_card_no',
        'water_meter_no',
        'gas_meter_no',
        'gas_card_no',
        'rent_cost',
        'status',
        'description',
        'amenities',
        'images',
    ];

    protected $casts = [
        'size_sqft' => 'integer',
        'bedrooms' => 'integer',
        'bathrooms' => 'integer',
        'balconies' => 'integer',
        'rent_cost' => 'decimal:2',
        'amenities' => 'array',
        'images' => 'array',
    ];

    public function leases(): HasMany
    {
        return $this->hasMany(Lease::class);
    }

    public function activeLease(): HasOne
    {
        return $this->hasOne(Lease::class)->where('status', 'active')->latestOfMany();
    }

    public function currentLease(): HasOne
    {
        return $this->activeLease();
    }

    public function maintenances(): HasMany
    {
        return $this->hasMany(Maintenance::class);
    }

    public function advanceInvoices(): HasMany
    {
        return $this->hasMany(AdvanceInvoice::class);
    }

    /** An active lease may only be opened on a vacant flat that has no other active lease. */
    public function isAvailable(): bool
    {
        return $this->status === 'vacant' && $this->leases()->where('status', 'active')->doesntExist();
    }

    /**
     * Recompute status from the flat's leases and maintenance tickets, the single source of
     * truth: an active lease means occupied, otherwise an open ticket means maintenance,
     * otherwise vacant. Called after any lease or maintenance-ticket change for the flat.
     */
    public function syncStatus(): void
    {
        $hasActiveLease = $this->leases()->where('status', 'active')->exists();
        $hasOpenTicket = $this->maintenances()->whereIn('status', ['pending', 'in_progress'])->exists();

        $status = match (true) {
            $hasActiveLease => 'occupied',
            $hasOpenTicket => 'maintenance',
            default => 'vacant',
        };

        if ($this->status !== $status) {
            $this->update(['status' => $status]);
        }
    }

    public function scopeVacant(Builder $query): Builder
    {
        return $query->where('status', 'vacant');
    }

    public function scopeOccupied(Builder $query): Builder
    {
        return $query->where('status', 'occupied');
    }

    public function scopeMaintenance(Builder $query): Builder
    {
        return $query->where('status', 'maintenance');
    }
}
