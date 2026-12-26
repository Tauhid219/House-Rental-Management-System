<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Expense extends Model
{
    use Auditable, HasFactory;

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

    public function scopeDirect($query)
    {
        return $query->where('expense_type', 'direct');
    }

    public function scopeIndirect($query)
    {
        return $query->where('expense_type', 'indirect');
    }
}
