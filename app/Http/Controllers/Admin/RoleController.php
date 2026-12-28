<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Support\Permissions;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    /**
     * System defined protected roles that cannot be deleted.
     */
    protected array $protectedRoles = ['admin', 'manager', 'tenant'];

    /**
     * Group available permissions into human-readable functional categories.
     *
     * Role and user management is reserved for the admin role, so those permissions are
     * not offered for other roles, where they would have no effect.
     */
    protected function getGroupedPermissions(?Role $role = null): array
    {
        $groups = Permissions::GROUPS;
        if ($role?->name !== 'admin') {
            unset($groups[Permissions::ACCESS_CONTROL_GROUP]);
        }

        $permissions = Permission::all();

        return array_map(
            fn (array $names) => $permissions->whereIn('name', $names)->values(),
            $groups,
        );
    }

    /**
     * Display a listing of all roles.
     */
    public function index(): Response
    {
        $roles = Role::withCount('users')
            ->with('permissions')
            ->orderBy('id', 'asc')
            ->get();

        return Inertia::render('admin/roles/index', [
            'roles' => $roles,
            'protectedRoles' => $this->protectedRoles,
            'totalPermissions' => Permission::count(),
        ]);
    }

    /**
     * Show form for creating a new role.
     */
    public function create(): Response
    {
        return Inertia::render('admin/roles/create', [
            'groupedPermissions' => $this->getGroupedPermissions(),
        ]);
    }

    /**
     * Store a newly created role in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:50', 'unique:roles,name'],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        $roleName = strtolower(trim($validated['name']));
        $role = Role::create([
            'name' => $roleName,
            'guard_name' => 'web',
        ]);

        if (! empty($validated['permissions'])) {
            $role->syncPermissions($validated['permissions']);
        }
        $this->logPermissions('created', $role, []);

        return redirect()
            ->route('admin.roles.index')
            ->with('success', "Role '{$role->name}' created successfully with assigned permissions.");
    }

    /**
     * Show form for editing an existing role.
     */
    public function edit(Role $role): Response
    {
        $role->load('permissions');

        return Inertia::render('admin/roles/edit', [
            'role' => $role,
            'rolePermissions' => $role->permissions->pluck('name')->toArray(),
            'groupedPermissions' => $this->getGroupedPermissions($role),
            'isProtected' => in_array($role->name, $this->protectedRoles),
        ]);
    }

    /**
     * Update the specified role in storage.
     */
    public function update(Request $request, Role $role): RedirectResponse
    {
        $isProtected = in_array($role->name, $this->protectedRoles);

        $rules = [
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ];

        if (! $isProtected) {
            $rules['name'] = ['required', 'string', 'max:50', 'unique:roles,name,'.$role->id];
        }

        $validated = $request->validate($rules);
        $oldName = $role->name;
        $oldPermissions = $this->permissionNames($role);

        if (! $isProtected && isset($validated['name'])) {
            $role->name = strtolower(trim($validated['name']));
            DB::transaction(function () use ($role) {
                $role->save();
                // users.role repeats the name of the user's role
                $role->users()->update(['role' => $role->name]);
            });
        }

        // If it's the admin role, ensure critical RBAC permissions are always retained to prevent lockout
        $permissionsToSync = $validated['permissions'] ?? [];
        if ($role->name === 'admin') {
            $mandatoryAdmin = ['manage roles', 'view roles', 'manage users'];
            $permissionsToSync = array_unique(array_merge($permissionsToSync, $mandatoryAdmin));
        }

        $role->syncPermissions($permissionsToSync);
        $this->logPermissions('updated', $role, $oldPermissions, $oldName);

        return redirect()
            ->route('admin.roles.index')
            ->with('success', "Role '{$role->name}' and its permissions updated successfully.");
    }

    /** @return list<string> */
    private function permissionNames(Role $role): array
    {
        return $role->permissions()->orderBy('name')->pluck('name')->all();
    }

    /** Roles belong to the permission package, so their changes are logged here. */
    private function logPermissions(string $action, Role $role, array $oldPermissions, ?string $oldName = null): void
    {
        $permissions = $this->permissionNames($role);
        $changes = [];

        if ($oldName !== null && $oldName !== $role->name) {
            $changes['name'] = ['old' => $oldName, 'new' => $role->name];
        }
        if ($oldPermissions !== $permissions) {
            $changes['permissions'] = ['old' => $oldPermissions, 'new' => $permissions];
        }

        if ($changes !== [] || $action === 'created') {
            AuditLog::record($action, $role, $role->name, $changes);
        }
    }

    /**
     * Remove the specified role from storage.
     */
    public function destroy(Role $role): RedirectResponse
    {
        if (in_array($role->name, $this->protectedRoles)) {
            return back()->with('error', "Default system role '{$role->name}' is protected and cannot be deleted.");
        }

        if ($role->users()->count() > 0) {
            return back()->with('error', "Cannot delete role '{$role->name}' because {$role->users()->count()} user(s) are currently assigned to it.");
        }

        $roleName = $role->name;
        $oldPermissions = $this->permissionNames($role);
        $role->delete();
        AuditLog::record('deleted', $role, $roleName, ['permissions' => ['old' => $oldPermissions, 'new' => null]]);

        return redirect()
            ->route('admin.roles.index')
            ->with('success', "Custom role '{$roleName}' deleted successfully.");
    }
}
