<?php

namespace App\Support;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;

/** Turns a tenant's login to the tenant portal on and off, and keeps its number up to date. */
class PortalAccess
{
    /** Without characters that look alike, because staff read it out or write it down. */
    private const PASSWORD_CHARACTERS = 'abcdefghjkmnpqrstuvwxyz23456789';

    /**
     * Also used to reset the password. Returns the temporary password, which is not kept
     * anywhere in readable form.
     */
    public static function turnOn(Tenant $tenant): string
    {
        return DB::transaction(function () use ($tenant) {
            $tenant = Tenant::whereKey($tenant->id)->lockForUpdate()->firstOrFail();
            $user = $tenant->user ?? new User(['name' => $tenant->name, 'phone' => $tenant->phone, 'role' => 'tenant']);

            if (! $user->isTenant()) {
                throw ValidationException::withMessages(['account' => 'This tenant is linked to a staff account, which cannot be used for the tenant portal.']);
            }

            $phone = self::claimPhone($tenant->phone, $user);
            $password = self::temporaryPassword();

            $user->forceFill([
                'status' => 'active',
                'login_phone' => $phone,
                'password' => $password,
                'must_change_password' => true,
                'remember_token' => Str::random(60),
            ])->save();
            $user->pushSubscriptions()->delete(); // a reset ends the login everywhere
            $user->syncRoles([Role::findOrCreate('tenant', 'web')]);

            if ($tenant->user_id !== $user->id) {
                $tenant->forceFill(['user_id' => $user->id])->save();
            }

            return $password;
        });
    }

    public static function turnOff(Tenant $tenant): void
    {
        if ($tenant->user?->isTenant()) {
            $tenant->user->update(['status' => 'inactive']);
            $tenant->user->pushSubscriptions()->delete();
        }
    }

    /** Call in the transaction that changes the tenant's phone. */
    public static function phoneChanged(Tenant $tenant): void
    {
        $user = $tenant->user;

        if (! $user?->isTenant() || $user->login_phone === null) {
            return;
        }

        // An account that is off gets its number when it is turned on again
        $phone = $user->hasPortalAccess() ? self::claimPhone($tenant->phone, $user) : null;
        $user->forceFill(['login_phone' => $phone, 'phone' => $tenant->phone])->save();
    }

    /** The login number for this account. An account that is turned off gives its number up. */
    private static function claimPhone(string $phone, User $for): string
    {
        $normalized = PhoneNumber::normalize($phone)
            ?? throw ValidationException::withMessages(['phone' => 'The portal login needs a full mobile number, such as 01711000000.']);

        $holder = User::where('login_phone', $normalized)->whereKeyNot($for->id ?? 0)->lockForUpdate()->first();

        if ($holder?->hasPortalAccess()) {
            throw ValidationException::withMessages(['phone' => "This number is already the portal login of {$holder->name}."]);
        }
        $holder?->forceFill(['login_phone' => null])->save();

        return $normalized;
    }

    private static function temporaryPassword(): string
    {
        $last = strlen(self::PASSWORD_CHARACTERS) - 1;

        return implode('', array_map(fn () => self::PASSWORD_CHARACTERS[random_int(0, $last)], range(1, 10)));
    }
}
