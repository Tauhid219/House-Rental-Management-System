<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Staff know the temporary password, so a tenant chooses their own before going on. */
class EnsureTemporaryPasswordIsChanged
{
    public function handle(Request $request, Closure $next): Response
    {
        return $request->user()->must_change_password ? redirect()->route('portal.password.edit') : $next($request);
    }
}
