<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Models\Concerns\Auditable;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use Auditable, HasFactory, HasRoles, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'role',
        'status',
        'avatar',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    protected function auditHidden(): array
    {
        return ['password'];
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isLastActiveAdmin(): bool
    {
        return $this->isAdmin() && ! static::where('role', 'admin')
            ->where('status', 'active')
            ->whereKeyNot($this->getKey())
            ->exists();
    }

    public function isManager(): bool
    {
        return $this->role === 'manager';
    }

    public function isTenant(): bool
    {
        return $this->role === 'tenant';
    }

    public function isActive(): bool
    {
        return $this->status !== 'inactive';
    }

    /**
     * Staff (admin, manager, or any custom role an admin creates) may use the
     * management portal; tenants and deactivated accounts may not.
     */
    public function canAccessAdminPanel(): bool
    {
        return $this->isActive() && filled($this->role) && ! $this->isTenant();
    }

    public function tenant(): HasOne
    {
        return $this->hasOne(Tenant::class);
    }

    public function paymentsReceived(): HasMany
    {
        return $this->hasMany(Payment::class, 'received_by_user_id');
    }
}
