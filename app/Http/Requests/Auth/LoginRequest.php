<?php

namespace App\Http\Requests\Auth;

use Illuminate\Auth\Events\Lockout;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ];
    }

    /**
     * Attempt to authenticate the request's credentials.
     *
     * @throws ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        if (! Auth::attempt($this->only('email', 'password'), $this->boolean('remember'))) {
            foreach ($this->limits() as [$key, , $seconds]) {
                RateLimiter::hit($key, $seconds);
            }

            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        $user = Auth::user();
        if (! $user->canAccessAdminPanel()) {
            Auth::guard('web')->logout();

            throw ValidationException::withMessages([
                'email' => $user->isActive()
                    ? 'This portal is for building staff only.'
                    : 'Your account has been deactivated. Please contact the administrator.',
            ]);
        }

        foreach ($this->limits() as [$key]) {
            RateLimiter::clear($key);
        }
    }

    /**
     * Ensure the login request is not rate limited.
     *
     * @throws ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        foreach ($this->limits() as [$key, $allowed]) {
            if (! RateLimiter::tooManyAttempts($key, $allowed)) {
                continue;
            }

            event(new Lockout($this));

            $seconds = RateLimiter::availableIn($key);

            throw ValidationException::withMessages([
                'email' => __('auth.throttle', [
                    'seconds' => $seconds,
                    'minutes' => ceil($seconds / 60),
                ]),
            ]);
        }
    }

    /**
     * The second limit stops guessing at one account from many addresses.
     *
     * @return list<array{string, int, int}> key, allowed failures, seconds
     */
    private function limits(): array
    {
        $account = 'staff-login:'.Str::transliterate(Str::lower($this->string('email')));

        return [["{$account}|{$this->ip()}", 5, 60], [$account, 30, 3600]];
    }
}
