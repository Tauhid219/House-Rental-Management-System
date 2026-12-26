<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/** Managers write notices; deleting stays with admins, as elsewhere. */
return new class extends Migration
{
    private const PERMISSIONS = ['view notices', 'create notices', 'delete notices'];

    public function up(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (self::PERMISSIONS as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $role = fn (string $name) => Role::where(['name' => $name, 'guard_name' => 'web'])->first();
        $role('admin')?->givePermissionTo(self::PERMISSIONS);
        $role('manager')?->givePermissionTo(['view notices', 'create notices']);
    }

    public function down(): void
    {
        Permission::whereIn('name', self::PERMISSIONS)->where('guard_name', 'web')->get()->each->delete();
    }
};
