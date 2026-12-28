<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Every filter in an address is a single value, so ?search[]=x is dropped instead of causing an error. */
class IgnoreListsInQuery
{
    public function handle(Request $request, Closure $next): Response
    {
        $request->query->replace(array_filter($request->query->all(), fn (mixed $value) => ! is_array($value)));

        return $next($request);
    }
}
