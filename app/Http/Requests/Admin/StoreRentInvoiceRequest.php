<?php

namespace App\Http\Requests\Admin;

use App\Support\Money;
use Illuminate\Foundation\Http\FormRequest;

class StoreRentInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'lease_id' => ['required', 'exists:leases,id'],
            'billing_month' => ['required', 'string', 'date_format:Y-m'],
            'rent_amount' => ['required', 'numeric', 'min:0'],
            'water_bill' => ['nullable', ...Money::partRules()],
            'service_charge' => ['nullable', ...Money::partRules()],
            'gas_bill' => ['nullable', ...Money::partRules()],
            'gas_type' => ['nullable', 'string', 'in:prepaid,billed'],
            'electricity_bill' => ['nullable', ...Money::partRules()],
            'electricity_type' => ['nullable', 'string', 'in:prepaid,billed'],
            'internet_bill' => ['nullable', ...Money::partRules()],
            'guard_bill' => ['nullable', ...Money::partRules()],
            'utility_charges' => ['nullable', 'numeric', 'min:0'],
            'other_charges' => ['nullable', ...Money::partRules()],
            'other_charges_description' => ['nullable', 'string', 'max:255'],
            'discount' => ['nullable', ...Money::rules()],
            'advance_adjustment' => ['nullable', ...Money::rules()],
            'due_date' => ['nullable', 'date'],
        ];
    }
}
