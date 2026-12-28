<?php

namespace App\Http\Requests\Admin;

use App\Support\Money;
use Illuminate\Foundation\Http\FormRequest;

class UpdateExpenseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'expense_type' => ['required', 'in:direct,indirect'],
            'category' => ['required', 'in:maintenance,utility,salary,tax,others'],
            'title' => ['required', 'string', 'max:255'],
            'amount' => ['required', ...Money::rules(min: '0.01')],
            'expense_date' => ['required', 'date'],
            'voucher_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
