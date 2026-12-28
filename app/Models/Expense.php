<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class Expense extends Model
{
    use Auditable, HasFactory;

    /** Vouchers are financial records: keep them off the public disk. */
    public const VOUCHER_DISK = 'local';

    protected $fillable = [
        'expense_type',
        'category',
        'title',
        'amount',
        'expense_date',
        'voucher_path',
        'notes',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'expense_date' => 'date:Y-m-d',
    ];

    protected static function booted(): void
    {
        static::updated(fn (Expense $expense) => $expense->wasChanged('voucher_path') && $expense->deleteOldVoucher());
        static::deleted(fn (Expense $expense) => $expense->deleteOldVoucher());
    }

    /** After commit, so a rolled-back change does not lose the file. */
    private function deleteOldVoucher(): void
    {
        if ($path = $this->getOriginal('voucher_path')) {
            DB::afterCommit(fn () => Storage::disk(self::VOUCHER_DISK)->delete($path));
        }
    }

    public function scopeDirect($query)
    {
        return $query->where('expense_type', 'direct');
    }

    public function scopeIndirect($query)
    {
        return $query->where('expense_type', 'indirect');
    }
}
