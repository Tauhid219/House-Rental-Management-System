<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Support\NoticePush;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $tenant = $request->user()->tenant;
        $bills = $tenant->invoices()->orderByDesc('billing_month')->get();
        $unpaid = $bills->filter(fn ($bill) => $bill->due_amount > 0);
        $dueDate = $unpaid->pluck('due_date')->filter()->min()?->toDateString();

        return Inertia::render('portal/home', [
            'pushKey' => NoticePush::publicKey(),
            'flat' => $tenant->activeLease?->flat?->flat_number,
            'due' => [
                'total' => round($unpaid->sum('due_amount'), 2),
                'date' => $dueDate,
                'overdue' => $dueDate !== null && $dueDate < now()->toDateString(),
            ],
            'bills' => $bills->take(3)->map(BillController::summary(...))->values(),
        ]);
    }
}
