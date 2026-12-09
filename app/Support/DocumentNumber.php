<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Model;

/**
 * Generates sequential document numbers such as INV-202609-0007.
 *
 * The next sequence is derived from the highest number already issued under the
 * same prefix (not from a row count), so deleting a document never causes a
 * duplicate number. Call it inside a DB transaction: the matching rows are read
 * with a locking read so concurrent requests are serialised on MySQL/InnoDB.
 */
class DocumentNumber
{
    /**
     * @param  class-string<Model>  $model
     */
    public static function next(string $model, string $column, string $prefix, int $pad): string
    {
        $highest = $model::query()
            ->where($column, 'like', $prefix.'%')
            ->lockForUpdate()
            ->pluck($column)
            ->map(fn (string $number) => substr($number, strlen($prefix)))
            ->filter(fn (string $suffix) => ctype_digit($suffix))
            ->map(fn (string $suffix) => (int) $suffix)
            ->max() ?? 0;

        return $prefix.str_pad((string) ($highest + 1), $pad, '0', STR_PAD_LEFT);
    }
}
