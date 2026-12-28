<?php

namespace App\Http\Requests\Admin;

use App\Support\Money;
use Illuminate\Foundation\Http\FormRequest;

class BatchGenerateInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'billing_month' => ['required', 'string', 'date_format:Y-m'],
            'due_date' => ['required', 'date'],
            'other_charges' => ['nullable', ...Money::partRules()],
        ];
    }
}
