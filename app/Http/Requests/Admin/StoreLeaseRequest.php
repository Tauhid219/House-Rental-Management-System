<?php

namespace App\Http\Requests\Admin;

use App\Models\Flat;
use App\Models\Lease;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

class StoreLeaseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'tenant_id' => ['required', 'exists:tenants,id'],
            'flat_id' => ['required', 'exists:flats,id', $this->flatMustBeAvailable(...)],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'agreed_monthly_rent' => ['required', 'numeric', 'min:0'],
            'advance_paid' => ['sometimes', 'required', 'numeric', 'min:0'],
            // Used to pre-fill monthly invoices; omitted values keep the column defaults
            'default_water_bill' => ['sometimes', 'required', 'numeric', 'min:0'],
            'default_service_charge' => ['sometimes', 'required', 'numeric', 'min:0'],
            'default_internet_bill' => ['sometimes', 'required', 'numeric', 'min:0'],
            'default_guard_bill' => ['sometimes', 'required', 'numeric', 'min:0'],
            'default_gas_type' => ['sometimes', 'required', 'in:prepaid,billed'],
            'default_electricity_type' => ['sometimes', 'required', 'in:prepaid,billed'],
            'status' => ['required', 'in:active,closed'],
        ];
    }

    /**
     * An active lease may only be opened on a vacant flat that has no other active lease.
     * Closed (historical) leases can be recorded against any flat.
     */
    private function flatMustBeAvailable(string $attribute, mixed $value, Closure $fail): void
    {
        if ($this->input('status') !== 'active') {
            return;
        }

        $hasActiveLease = Lease::where('flat_id', $value)->where('status', 'active')->exists();
        $flat = Flat::find($value);

        if ($hasActiveLease || ($flat && $flat->status !== 'vacant')) {
            $fail('This flat is not vacant or already has an active lease.');
        }
    }
}
