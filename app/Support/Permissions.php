<?php

namespace App\Support;

/**
 * The portal's permission catalogue: every permission the routes check, and the
 * defaults for the built-in roles.
 */
class Permissions
{
    public const ACCESS_CONTROL_GROUP = 'Access Control (RBAC)';

    /** @var array<string, list<string>> */
    public const GROUPS = [
        'Flats & Properties' => ['view flats', 'create flats', 'edit flats', 'delete flats'],
        'Tenants Directory' => ['view tenants', 'create tenants', 'edit tenants', 'delete tenants', 'manage tenant logins'],
        'Lease Agreements' => ['view leases', 'create leases', 'edit leases', 'delete leases'],
        'Rent & Advance Invoices' => ['view invoices', 'create invoices', 'edit invoices', 'delete invoices', 'refund advances'],
        'Payments & Receipts' => ['view payments', 'create payments', 'void payments'],
        'Property Maintenance' => ['view maintenances', 'create maintenances', 'edit maintenances', 'delete maintenances'],
        'Building Expenses' => ['view expenses', 'create expenses', 'edit expenses', 'delete expenses'],
        'Financial Reports' => ['view reports'],
        'Audit Log' => ['view audit log'],
        'Tenant Notices' => ['view notices', 'create notices', 'delete notices'],
        'Tour Leads & Inquiries' => ['view contacts', 'edit contacts', 'delete contacts'],
        // Role and user management is reserved for the admin role itself (see routes/web.php).
        self::ACCESS_CONTROL_GROUP => ['view roles', 'manage roles', 'manage users'],
    ];

    /** @return list<string> */
    public static function all(): array
    {
        return array_merge(...array_values(self::GROUPS));
    }

    /** @return list<string> */
    public static function defaultsFor(string $role): array
    {
        return match ($role) {
            'admin' => self::all(),
            // Day-to-day operations, but no deletions, refunds, voiding, audit log or access control.
            'manager' => array_values(array_filter(
                array_diff(self::all(), self::GROUPS[self::ACCESS_CONTROL_GROUP], ['refund advances', 'void payments', 'view audit log']),
                fn (string $permission) => ! str_starts_with($permission, 'delete '),
            )),
            'tenant' => ['view flats', 'view invoices', 'view payments'],
            default => [],
        };
    }
}
