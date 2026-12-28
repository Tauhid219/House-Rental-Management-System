<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\Flat;
use App\Models\Lease;
use App\Models\RentInvoice;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        // Figures the user has no permission to see are sent as null, not merely hidden in the UI.
        $user = $request->user();
        $canLeases = $user->can('view leases');
        $canInvoices = $user->can('view invoices');
        $canContacts = $user->can('view contacts');

        $totalFlats = Flat::count();
        $vacantFlats = Flat::where('status', 'vacant')->count();
        $occupiedFlats = Flat::where('status', 'occupied')->count();
        $maintenanceFlats = Flat::where('status', 'maintenance')->count();

        $activeTenants = Tenant::where('status', 'active')->count();
        $activeLeases = Lease::where('status', 'active')->count();

        $monthlyRentExpected = Lease::totalCurrentRent();

        $pendingInvoicesCount = RentInvoice::whereIn('status', ['unpaid', 'partially_paid'])->count();
        $pendingInvoicesSum = RentInvoice::whereIn('status', ['unpaid', 'partially_paid'])->sum(DB::raw('total_payable - paid_amount'));
        $paidInvoicesSum = RentInvoice::sum('paid_amount');

        $newContactsCount = Contact::where('status', 'new')->count();

        $recentLeases = Lease::with(['tenant:id,name,phone', 'flat:id,flat_number,floor', 'renewals'])
            ->latest()
            ->take(5)
            ->get()
            ->append('current_rent');

        $endingLeases = Lease::endingWithin(60)->with(['tenant:id,name', 'flat:id,flat_number'])->orderBy('end_date')->get()
            ->map(fn (Lease $lease) => [
                'id' => $lease->id,
                'flat' => $lease->flat->flat_number,
                'tenant' => $lease->tenant->name,
                'end_date' => $lease->end_date->toDateString(),
                'days_left' => (int) today()->diffInDays($lease->end_date),
            ]);

        $recentContacts = Contact::latest()
            ->take(5)
            ->get();

        $flatsByFloor = Flat::selectRaw('floor, count(*) as total, sum(case when status = "vacant" then 1 else 0 end) as vacant_count')
            ->groupBy('floor')
            ->orderBy('floor')
            ->get();

        return Inertia::render('dashboard', [
            'stats' => [
                'total_flats' => $totalFlats,
                'vacant_flats' => $vacantFlats,
                'occupied_flats' => $occupiedFlats,
                'maintenance_flats' => $maintenanceFlats,
                'active_tenants' => $user->can('view tenants') ? $activeTenants : null,
                'active_leases' => $canLeases ? $activeLeases : null,
                'monthly_rent_expected' => $canLeases ? (float) $monthlyRentExpected : null,
                'pending_invoices_count' => $canInvoices ? $pendingInvoicesCount : null,
                'pending_invoices_sum' => $canInvoices ? (float) $pendingInvoicesSum : null,
                'paid_invoices_sum' => $canInvoices ? (float) $paidInvoicesSum : null,
                'new_contacts_count' => $canContacts ? $newContactsCount : null,
                'occupancy_rate' => $totalFlats > 0 ? round(($occupiedFlats / $totalFlats) * 100, 1) : 0,
            ],
            'recentLeases' => $canLeases ? $recentLeases : [],
            'endingLeases' => $canLeases ? $endingLeases : [],
            'recentContacts' => $canContacts ? $recentContacts : [],
            'flatsByFloor' => $flatsByFloor,
        ]);
    }
}
