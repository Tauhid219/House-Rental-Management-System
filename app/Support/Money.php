<?php

namespace App\Support;

/** Validation rules for amounts in taka, which the database keeps as decimal(10,2). */
class Money
{
    /** The most a column can hold. */
    public const MAX = '99999999.99';

    /** For the parts of a bill, so that their sum still fits. */
    public const MAX_PART = '9999999.99';

    /** @return list<string> */
    public static function rules(string $min = '0', string $max = self::MAX): array
    {
        return ['numeric', 'decimal:0,2', "min:{$min}", "max:{$max}"];
    }

    /** @return list<string> */
    public static function partRules(): array
    {
        return self::rules(max: self::MAX_PART);
    }
}
