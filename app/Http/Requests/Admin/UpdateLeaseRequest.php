<?php

namespace App\Http\Requests\Admin;

use Illuminate\Support\Arr;

/** The tenant and flat of a lease are fixed, and its status changes only by terminating it. */
class UpdateLeaseRequest extends StoreLeaseRequest
{
    public function rules(): array
    {
        return Arr::except(parent::rules(), ['tenant_id', 'flat_id', 'status']);
    }
}
