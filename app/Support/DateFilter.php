<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;

/** A date or month from the address, or the default when it is missing or not a real one. */
class DateFilter
{
    public static function get(Request $request, string $key, string $default, string $format = 'Y-m-d'): string
    {
        $value = $request->query($key);

        return is_string($value) && Date::canBeCreatedFromFormat($value, $format) ? $value : $default;
    }
}
