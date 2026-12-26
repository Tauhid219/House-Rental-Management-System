<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAdvanceRefundRequest;
use App\Http\Requests\Admin\VoidRecordRequest;
use App\Models\AdvanceRefund;
use App\Models\Lease;
use App\Support\DocumentNumber;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdvanceRefundController extends Controller
{
    public function store(StoreAdvanceRefundRequest $request, Lease $lease): RedirectResponse
    {
        $data = $request->validated();

        $refund = DB::transaction(function () use ($request, $data, $lease) {
            $balance = Lease::whereKey($lease->id)->lockForUpdate()->firstOrFail()->advanceBalance();

            if ((float) $data['amount'] > $balance) {
                throw ValidationException::withMessages([
                    'amount' => 'Only '.number_format(max(0, $balance), 2).' of the advance is left to refund.',
                ]);
            }

            return AdvanceRefund::create($data + [
                'refund_no' => DocumentNumber::next(AdvanceRefund::class, 'refund_no', 'REF-'.now()->format('Ym').'-', 4),
                'lease_id' => $lease->id,
                'refunded_by_user_id' => $request->user()->id,
            ]);
        });

        return back()->with('success', "Advance refund {$refund->refund_no} recorded.");
    }

    public function void(VoidRecordRequest $request, AdvanceRefund $advanceRefund): RedirectResponse
    {
        $voided = DB::transaction(function () use ($request, $advanceRefund) {
            $refund = AdvanceRefund::whereKey($advanceRefund->id)->lockForUpdate()->firstOrFail();
            if ($refund->isVoided()) {
                return false;
            }
            $refund->markVoided($request->user(), $request->validated('void_reason'));

            return true;
        });

        return $voided
            ? back()->with('success', "Refund {$advanceRefund->refund_no} voided and returned to the advance balance.")
            : back()->with('error', "Refund {$advanceRefund->refund_no} is already voided.");
    }
}
