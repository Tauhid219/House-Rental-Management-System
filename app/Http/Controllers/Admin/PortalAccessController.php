<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Support\PortalAccess;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PortalAccessController extends Controller
{
    public function show(Tenant $tenant): Response
    {
        $user = $tenant->user;

        return Inertia::render('admin/tenants/portal-access', [
            'tenant' => $tenant->only(['id', 'name', 'phone']),
            'access' => [
                'on' => (bool) $user?->hasPortalAccess(),
                'waiting_for_first_login' => (bool) $user?->must_change_password,
            ],
            'portalUrl' => route('portal.login'),
        ]);
    }

    /**
     * Turns access on or resets the password. The password goes out in this response only: a
     * flash message would store it in the session, and page props in the browser history.
     */
    public function store(Tenant $tenant): JsonResponse
    {
        return response()
            ->json(['password' => PortalAccess::turnOn($tenant)])
            ->header('Cache-Control', 'no-store, private');
    }

    public function destroy(Tenant $tenant): RedirectResponse
    {
        PortalAccess::turnOff($tenant);

        return back()->with('success', "Portal access of {$tenant->name} is turned off.");
    }
}
