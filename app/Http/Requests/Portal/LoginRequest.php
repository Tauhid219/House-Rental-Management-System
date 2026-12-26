<?php

namespace App\Http\Requests\Portal;

use App\Models\User;
use App\Support\PhoneNumber;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone' => ['required', 'string', 'max:30'],
            'password' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'phone.*' => 'আপনার মোবাইল নম্বর লিখুন।',
            'password.*' => 'আপনার পাসওয়ার্ড লিখুন।',
        ];
    }

    /** @throws ValidationException */
    public function authenticate(): void
    {
        $phone = PhoneNumber::normalize($this->validated('phone')) ?? 'invalid';
        // [key, allowed failures, seconds]; the second stops guessing from many addresses
        $limits = [["portal-login:{$phone}|{$this->ip()}", 5, 60], ["portal-login:{$phone}", 30, 3600]];

        foreach ($limits as [$key, $allowed]) {
            if (RateLimiter::tooManyAttempts($key, $allowed)) {
                $minutes = strtr((string) ceil(RateLimiter::availableIn($key) / 60), PhoneNumber::LATIN_TO_BANGLA);

                throw ValidationException::withMessages(['phone' => "অনেকবার ভুল হয়েছে। {$minutes} মিনিট পর আবার চেষ্টা করুন।"]);
            }
        }

        $turnedOff = false;
        $loggedIn = Auth::attemptWhen(
            ['login_phone' => $phone, 'role' => 'tenant', 'password' => $this->validated('password')],
            function (User $user) use (&$turnedOff) {
                $turnedOff = ! $user->hasPortalAccess();

                return ! $turnedOff;
            },
            $this->boolean('remember'),
        );

        if (! $loggedIn) {
            foreach ($limits as [$key, , $seconds]) {
                RateLimiter::hit($key, $seconds);
            }

            throw ValidationException::withMessages([
                'phone' => $turnedOff ? 'আপনার লগইন বন্ধ আছে। অফিসে যোগাযোগ করুন।' : 'মোবাইল নম্বর বা পাসওয়ার্ড ঠিক নেই।',
            ]);
        }

        foreach ($limits as [$key]) {
            RateLimiter::clear($key);
        }
    }
}
