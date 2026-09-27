<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTenantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'spouse_name' => ['nullable', 'string', 'max:255'],
            'spouse_nid' => ['nullable', 'string', 'max:100'],
            'spouse_phone' => ['nullable', 'string', 'max:30'],
            'children' => ['nullable', 'array'],
            'children.*.name' => ['nullable', 'string', 'max:255'],
            'children.*.brc' => ['nullable', 'string', 'max:100'],
            'adult_members' => ['nullable', 'array'],
            'adult_members.*.name' => ['nullable', 'string', 'max:255'],
            'adult_members.*.relation' => ['nullable', 'string', 'max:100'],
            'adult_members.*.nid' => ['nullable', 'string', 'max:100'],
            'adult_members.*.phone' => ['nullable', 'string', 'max:30'],
            'nid_passport' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'emergency_contact' => ['nullable', 'string', 'max:100'],
            'occupation' => ['nullable', 'string', 'max:150'],
            'job_office_name' => ['nullable', 'string', 'max:255'],
            'job_office_address' => ['nullable', 'string', 'max:1000'],
            'family_members' => ['nullable', 'integer', 'min:1', 'max:30'],
            'present_address' => ['nullable', 'string', 'max:1000'],
            'permanent_address' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', 'in:active,past'],
        ];
    }
}
