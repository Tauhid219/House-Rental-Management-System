<?php

use App\Http\Middleware\EnsureTemporaryPasswordIsChanged;
use App\Http\Middleware\EnsureUserIsStaff;
use App\Http\Middleware\EnsureUserIsTenant;
use App\Http\Middleware\ForceHttps;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\IgnoreListsInQuery;
use App\Http\Middleware\SecurityHeaders;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->append([ForceHttps::class, SecurityHeaders::class]);

        $middleware->web(append: [
            IgnoreListsInQuery::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'staff' => EnsureUserIsStaff::class,
            'portal' => EnsureUserIsTenant::class,
            'portal.password' => EnsureTemporaryPasswordIsChanged::class,
            'role' => RoleMiddleware::class,
            'permission' => PermissionMiddleware::class,
            'role_or_permission' => RoleOrPermissionMiddleware::class,
        ]);

        $middleware->redirectTo(
            guests: fn (Request $request) => route($request->is('my', 'my/*') ? 'portal.login' : 'login'),
            users: fn (Request $request) => route($request->user()->isTenant() ? 'portal.home' : 'dashboard'),
        );
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
