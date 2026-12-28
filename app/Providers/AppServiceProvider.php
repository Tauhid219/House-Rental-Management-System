<?php

namespace App\Providers;

use App\Models\Lease;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Short names in documents.documentable_type instead of class names
        Relation::morphMap(['tenant' => Tenant::class, 'lease' => Lease::class]);

        // Staff passwords; tenants have their own rule in the portal
        Password::defaults(fn () => Password::min(12));

        // Admins hold every permission, so editing the role can never lock them out.
        Gate::before(fn (User $user) => $user->hasRole('admin') ? true : null);
    }
}
