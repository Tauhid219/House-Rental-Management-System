<?php

namespace App\Support;

use Carbon\CarbonInterface;

/** Months and dates in Bangla, written as in resources/js/lib/bangla.ts. */
class BanglaDate
{
    private const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

    private const DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

    public static function month(CarbonInterface $date): string
    {
        return self::MONTHS[$date->month - 1].' '.self::digits($date->year);
    }

    public static function full(CarbonInterface $date): string
    {
        return self::digits($date->day).' '.self::month($date);
    }

    private static function digits(int $number): string
    {
        return str_replace(range(0, 9), self::DIGITS, (string) $number);
    }
}
