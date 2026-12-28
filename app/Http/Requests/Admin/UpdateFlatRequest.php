<?php

namespace App\Http\Requests\Admin;

use App\Models\Flat;
use App\Models\Lease;
use App\Support\Money;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateFlatRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $flatId = $this->route('flat')?->id ?? $this->route('flat');

        return [
            'flat_number' => ['required', 'string', 'max:50', Rule::unique('flats', 'flat_number')->ignore($flatId)],
            'floor' => ['required', 'string', 'max:50'],
            'size_sqft' => ['required', 'integer', 'min:100', 'max:20000'],
            'bedrooms' => ['required', 'integer', 'min:1', 'max:10'],
            'bathrooms' => ['required', 'integer', 'min:1', 'max:10'],
            'balconies' => ['nullable', 'integer', 'min:0', 'max:10'],
            'electricity_meter_no' => ['nullable', 'string', 'max:100'],
            'electricity_card_no' => ['nullable', 'string', 'max:100'],
            'water_meter_no' => ['nullable', 'string', 'max:100'],
            'gas_meter_no' => ['nullable', 'string', 'max:100'],
            'gas_card_no' => ['nullable', 'string', 'max:100'],
            'rent_cost' => ['required', ...Money::partRules()],
            'status' => ['required', 'in:vacant,occupied,maintenance', $this->statusMustMatchLease(...)],
            'description' => ['nullable', 'string', 'max:3000'],
            'amenities' => ['nullable', 'array'],
            'amenities.*' => ['string'],
            'images' => ['nullable', 'array'],
            'images.*' => ['string'],
        ];
    }

    /**
     * Occupancy follows the lease register: a flat with an active lease must stay "occupied"
     * (terminate the lease instead), and only a leased flat can be "occupied".
     */
    private function statusMustMatchLease(string $attribute, mixed $value, Closure $fail): void
    {
        $flat = $this->route('flat');
        $hasActiveLease = $flat instanceof Flat
            && Lease::where('flat_id', $flat->id)->where('status', 'active')->exists();

        if ($hasActiveLease && $value !== 'occupied') {
            $fail('This flat has an active lease. Terminate the lease before changing its status.');
        } elseif (! $hasActiveLease && $value === 'occupied') {
            $fail('A flat can only be marked occupied by creating a lease for it.');
        }
    }
}
