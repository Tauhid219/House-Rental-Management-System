<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Str;

/** The server posts to this address, so only those of the known push services are allowed. */
class PushEndpoint implements ValidationRule
{
    private const HOSTS = [
        'fcm.googleapis.com', // Chrome, Edge on Android, Samsung Internet
        '*.push.services.mozilla.com',
        '*.push.apple.com',
        '*.notify.windows.com', // Edge on Windows
    ];

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        // Leaves no room for a port, a user part or characters that programs read differently
        $valid = is_string($value)
            && preg_match('~^https://([a-z0-9.-]+)/[\x21-\x5b\x5d-\x7e]*$~D', $value, $match)
            && Str::is(self::HOSTS, $match[1]);

        if (! $valid) {
            $fail('This is not the address of a known push service.');
        }
    }
}
