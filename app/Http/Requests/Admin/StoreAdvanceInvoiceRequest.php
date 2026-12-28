<?php

namespace App\Http\Requests\Admin;

use App\Models\Lease;
use App\Support\Money;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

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
            'amount' => ['required', ...Money::rules(min: '1')],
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

    /**
     * When a lease is linked, the advance is credited to that lease's advance_paid, so the
     * tenant and flat on the receipt must be the lease's own tenant and flat.
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->isNotEmpty() || ! $this->filled('lease_id')) {
                    return;
                }

                $lease = Lease::find($this->input('lease_id'));

                if ((int) $this->input('tenant_id') !== (int) $lease->tenant_id) {
                    $validator->errors()->add('tenant_id', 'The tenant does not match the selected lease.');
                }
                if ((int) $this->input('flat_id') !== (int) $lease->flat_id) {
                    $validator->errors()->add('flat_id', 'The flat does not match the selected lease.');
                }
            },
        ];
    }
}
