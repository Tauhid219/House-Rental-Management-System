<?php

namespace App\Http\Requests\Admin;

use App\Support\Money;
use Illuminate\Foundation\Http\FormRequest;

class StoreAdvanceRefundRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'amount' => ['required', ...Money::rules(min: '0.01')],
            'payment_method' => ['required', 'in:cash,cheque,mfs,bank,other'],
            'transaction_id' => ['nullable', 'string', 'max:100'],
            'refund_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
