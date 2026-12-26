<?php

namespace App\Support;

class PhoneNumber
{
    public const LATIN_TO_BANGLA = ['0' => '০', '1' => '১', '2' => '২', '3' => '৩', '4' => '৪', '5' => '৫', '6' => '৬', '7' => '৭', '8' => '৮', '9' => '৯'];

    /**
     * The digits of a phone number with its country code, so that 01711-000000 and
     * +880 1711 000000 are equal. Null when it cannot be a full number.
     */
    public static function normalize(string $phone): ?string
    {
        $digits = preg_replace('/\D/', '', strtr($phone, array_flip(self::LATIN_TO_BANGLA)));
        $digits = preg_replace('/^00/', '', $digits);
        $digits = preg_replace('/^(?:880)?0(1\d{9})$/', '880$1', $digits);

        return preg_match('/^\d{8,15}$/', $digits) ? $digits : null;
    }
}
