<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/**
 * Routes now enforce permissions, and these actions had none. Built-in roles that already
 * exist receive them; on a fresh install the roles are created by RolesAndPermissionsSeeder.
 */
return new class extends Migration
{
    private const PERMISSIONS = ['delete maintenances', 'delete expenses', 'edit contacts', 'delete contacts'];

    public function up(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (self::PERMISSIONS as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        Role::where(['name' => 'admin', 'guard_name' => 'web'])->first()?->givePermissionTo(self::PERMISSIONS);
        Role::where(['name' => 'manager', 'guard_name' => 'web'])->first()?->givePermissionTo('edit contacts');
    }

    public function down(): void
    {
        Permission::whereIn('name', self::PERMISSIONS)->where('guard_name', 'web')->get()->each->delete();
    }
};
