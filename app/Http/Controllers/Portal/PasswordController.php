<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PasswordController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('portal/password', ['firstTime' => $request->user()->must_change_password]);
    }

    /** The other sessions of the account end, because `auth.session` compares their password hash. */
    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'endpoint' => ['nullable', 'string'],
            'current_password' => [Rule::excludeIf($user->must_change_password), 'required', 'current_password'],
            'password' => ['bail', 'required', 'string', 'min:8', 'max:255', 'confirmed', function (string $attribute, string $value, Closure $fail) use ($user) {
                if (Hash::check($value, $user->password)) {
                    $fail('আগের পাসওয়ার্ডটি আবার দেওয়া যাবে না।');
                }
            }],
        ], [
            'current_password.*' => 'এখনকার পাসওয়ার্ড ঠিক নেই।',
            'password.confirmed' => 'দুই ঘরের পাসওয়ার্ড মেলেনি।',
            'password.*' => 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।',
        ]);

        $user->forceFill([
            'password' => $data['password'],
            'must_change_password' => false,
            'remember_token' => Str::random(60),
        ])->save();
        // The other devices are logged out, so push ends there too
        $user->pushSubscriptions()->where('endpoint', '!=', $request->string('endpoint')->value())->delete();

        return redirect()->route('portal.home')->with('success', 'পাসওয়ার্ড বদলানো হয়েছে।');
    }
}
