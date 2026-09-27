<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreAdvanceInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'lease_id' => ['nullable', 'exists:leases,id'],
            'tenant_id' => ['required', 'exists:tenants,id'],
            'flat_id' => ['required', 'exists:flats,id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'payment_method' => ['required', 'in:cash,cheque,mfs,bank,other'],
            'transaction_id' => ['nullable', 'string', 'max:100'],
            'payment_date' => ['required', 'date'],
            'electricity_meter_no' => ['nullable', 'string', 'max:100'],
            'electricity_card_no' => ['nullable', 'string', 'max:100'],
            'water_meter_no' => ['nullable', 'string', 'max:100'],
            'gas_meter_no' => ['nullable', 'string', 'max:100'],
            'gas_card_no' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
