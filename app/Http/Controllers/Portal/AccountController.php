<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Lease;
use App\Support\NoticePush;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $leases = $request->user()->tenant->leases()->with(['flat', 'renewals'])->orderByDesc('start_date')->get();

        return Inertia::render('portal/account', [
            'pushKey' => NoticePush::publicKey(),
            'leases' => $leases->sortByDesc(fn (Lease $lease) => $lease->status === 'active')->values()->map(fn (Lease $lease) => [
                'flat' => $lease->flat?->flat_number,
                'active' => $lease->status === 'active',
                'start' => $lease->start_date->toDateString(),
                'end' => $lease->end_date?->toDateString(),
                'rent' => $lease->current_rent,
                'advance' => $lease->advanceSummary(),
            ]),
        ]);
    }
}
