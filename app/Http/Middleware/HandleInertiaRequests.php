<?php

namespace App\Http\Middleware;

use App\Models\Notice;
use App\Support\Permissions;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        // The tenant portal gets only what its pages show
        if ($request->is('my', 'my/*')) {
            $tenant = $request->user()?->tenant;

            return array_merge(parent::share($request), [
                'name' => config('app.name'),
                'auth' => ['user' => $request->user() ? ['name' => $tenant?->name] : null],
                'flash' => ['success' => fn () => $request->session()->get('success')],
                'unreadNotices' => fn () => $tenant ? Notice::unreadBy($tenant)->count() : 0,
            ]);
        }

        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return array_merge(parent::share($request), [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user(),
                'permissions' => fn () => $this->permissions($request),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ]);
    }

    /**
     * Permission names the UI uses to hide actions; the routes enforce them.
     *
     * @return list<string>
     */
    private function permissions(Request $request): array
    {
        $user = $request->user();

        return match (true) {
            $user === null => [],
            $user->hasRole('admin') => Permissions::all(),
            default => $user->getAllPermissions()->pluck('name')->values()->all(),
        };
    }
}
