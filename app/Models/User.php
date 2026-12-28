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
use Illuminate\Support\Str;
use NotificationChannels\WebPush\HasPushSubscriptions;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use Auditable, HasFactory, HasPushSubscriptions, HasRoles, Notifiable;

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
            'must_change_password' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::deleted(fn (User $user) => $user->pushSubscriptions()->delete());
    }

    protected function auditHidden(): array
    {
        return ['password'];
    }

    /** Ends every other session: `auth.session` compares password hashes, and the new token voids "remember me". */
    public function changePassword(string $password): void
    {
        $this->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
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

    /** Tenants log in to their own portal with login_phone, once staff have turned access on. */
    public function hasPortalAccess(): bool
    {
        return $this->isTenant() && $this->isActive() && $this->login_phone !== null;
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
