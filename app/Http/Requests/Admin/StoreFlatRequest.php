<?php

namespace App\Http\Requests\Admin;

use App\Support\Money;
use Illuminate\Foundation\Http\FormRequest;

class StoreFlatRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'flat_number' => ['required', 'string', 'max:50', 'unique:flats,flat_number'],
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
            'status' => ['required', 'in:vacant,maintenance'], // "occupied" is set by creating a lease
            'description' => ['nullable', 'string', 'max:3000'],
            'amenities' => ['nullable', 'array'],
            'amenities.*' => ['string'],
            'images' => ['nullable', 'array'],
            'images.*' => ['string'],
        ];
    }
}
