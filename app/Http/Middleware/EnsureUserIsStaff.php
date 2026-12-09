<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Restricts the management portal to active staff accounts.
 *
 * Tenants have no portal of their own, so a tenant account is refused, and an account
 * deactivated by an admin is logged out on its next request.
 */
class EnsureUserIsStaff
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->isActive()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors([
                'email' => 'Your account has been deactivated. Please contact the administrator.',
            ]);
        }

        abort_unless($user?->canAccessAdminPanel(), 403, 'You do not have access to the management portal.');

        return $next($request);
    }
}
