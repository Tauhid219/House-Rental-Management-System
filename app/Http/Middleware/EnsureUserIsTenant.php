<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/** Lets only tenants whose portal access is on into the tenant portal. */
class EnsureUserIsTenant
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user->isTenant()) {
            return redirect()->route('dashboard');
        }

        if (! $user->hasPortalAccess() || $user->tenant === null) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('portal.login')->withErrors(['phone' => 'আপনার লগইন বন্ধ আছে। অফিসে যোগাযোগ করুন।']);
        }

        return $next($request);
    }
}
