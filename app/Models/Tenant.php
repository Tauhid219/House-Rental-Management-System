<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use App\Models\Concerns\HasDocuments;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Tenant extends Model
{
    use Auditable, HasDocuments, HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'spouse_name',
        'spouse_nid',
        'spouse_phone',
        'children',
        'adult_members',
        'nid_passport',
        'phone',
        'email',
        'emergency_contact',
        'photo_path',
        'nid_doc_path',
        'occupation',
        'job_office_name',
        'job_office_address',
        'family_members',
        'present_address',
        'permanent_address',
        'status',
    ];

    protected $casts = [
        'family_members' => 'integer',
        'children' => 'array',
        'adult_members' => 'array',
    ];

    /** What a receipt or a list to choose from shows; the NID only to those who may open the tenants' own pages. */
    public static function receiptColumns(User $viewer): string
    {
        return $viewer->can('view tenants') ? 'id,name,phone,nid_passport,job_office_name' : 'id,name,phone';
    }

    protected static function booted(): void
    {
        static::deleted(function (Tenant $tenant) {
            if ($tenant->user?->isTenant()) {
                $tenant->user->delete();
            }
        });
    }

    protected function auditHidden(): array
    {
        return ['nid_passport', 'spouse_nid', 'children', 'adult_members'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function leases(): HasMany
    {
        return $this->hasMany(Lease::class);
    }

    public function activeLease(): HasOne
    {
        return $this->hasOne(Lease::class)->where('status', 'active')->latestOfMany();
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(RentInvoice::class);
    }

    public function advanceInvoices(): HasMany
    {
        return $this->hasMany(AdvanceInvoice::class);
    }

    /** A payment belongs to a tenant through its invoice. */
    public function payments(): HasManyThrough
    {
        return $this->hasManyThrough(Payment::class, RentInvoice::class, 'tenant_id', 'invoice_id');
    }
}
