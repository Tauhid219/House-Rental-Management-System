<?php

use App\Http\Controllers\Admin\AdminProfileController;
use App\Http\Controllers\Admin\AdvanceInvoiceController;
use App\Http\Controllers\Admin\AdvanceRefundController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\ContactInquiryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DocumentController;
use App\Http\Controllers\Admin\ExpenseController;
use App\Http\Controllers\Admin\FlatController;
use App\Http\Controllers\Admin\LeaseController;
use App\Http\Controllers\Admin\MaintenanceController;
use App\Http\Controllers\Admin\ManualController;
use App\Http\Controllers\Admin\NoticeController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\PortalAccessController;
use App\Http\Controllers\Admin\RentInvoiceController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\TenantController;
use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\FrontendController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Client-Facing Routes
|--------------------------------------------------------------------------
*/
Route::get('/', [FrontendController::class, 'home'])->name('home');
Route::get('/flats', [FrontendController::class, 'flats'])->name('flats.index');
Route::get('/flats/{flat}', [FrontendController::class, 'showFlat'])->name('flats.show');
// Public forms are rate-limited per IP to stop bots flooding the inquiries inbox / subscriber list
Route::middleware('throttle:5,1')->group(function () {
    Route::post('/contact', [FrontendController::class, 'contactStore'])->name('contact.store');
    Route::post('/subscribe', [FrontendController::class, 'subscribe'])->name('subscribe.store');
});

/*
|--------------------------------------------------------------------------
| Authenticated Management Routes (Admin & Property Managers)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'auth.session', 'staff'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        // Flats Management CRUD
        Route::resource('flats', FlatController::class)->except('show')
            ->middlewareFor('index', 'permission:view flats')
            ->middlewareFor(['create', 'store'], 'permission:create flats')
            ->middlewareFor(['edit', 'update'], 'permission:edit flats')
            ->middlewareFor('destroy', 'permission:delete flats');

        // Tenants Management CRUD
        Route::resource('tenants', TenantController::class)->except('show')
            ->middlewareFor('index', 'permission:view tenants')
            ->middlewareFor(['create', 'store'], 'permission:create tenants')
            ->middlewareFor(['edit', 'update'], 'permission:edit tenants')
            ->middlewareFor('destroy', 'permission:delete tenants');

        // The tenant's login to the tenant portal
        Route::middleware('permission:manage tenant logins')->group(function () {
            Route::get('tenants/{tenant}/portal-access', [PortalAccessController::class, 'show'])->name('tenants.portal-access.show');
            Route::post('tenants/{tenant}/portal-access', [PortalAccessController::class, 'store'])->name('tenants.portal-access.store');
            Route::delete('tenants/{tenant}/portal-access', [PortalAccessController::class, 'destroy'])->name('tenants.portal-access.destroy');
        });

        // Leases Management
        Route::get('leases', [LeaseController::class, 'index'])->name('leases.index')->middleware('permission:view leases');
        Route::get('leases/create', [LeaseController::class, 'create'])->name('leases.create')->middleware('permission:create leases');
        Route::post('leases', [LeaseController::class, 'store'])->name('leases.store')->middleware('permission:create leases');
        Route::get('leases/{lease}', [LeaseController::class, 'show'])->name('leases.show')->middleware('permission:view leases');
        Route::get('leases/{lease}/edit', [LeaseController::class, 'edit'])->name('leases.edit')->middleware('permission:edit leases');
        Route::put('leases/{lease}', [LeaseController::class, 'update'])->name('leases.update')->middleware('permission:edit leases');
        Route::post('leases/{lease}/renewals', [LeaseController::class, 'renew'])->name('leases.renew')->middleware('permission:edit leases');
        Route::post('leases/{lease}/advance-refunds', [AdvanceRefundController::class, 'store'])->name('advance-refunds.store')->middleware('permission:refund advances');
        Route::post('advance-refunds/{advanceRefund}/void', [AdvanceRefundController::class, 'void'])->name('advance-refunds.void')->middleware('permission:refund advances');
        Route::post('leases/{lease}/terminate', [LeaseController::class, 'terminate'])->name('leases.terminate')->middleware('permission:edit leases');

        // Tenant and lease documents (private files); a document is found only under its own owner
        Route::scopeBindings()->group(function () {
            Route::get('tenants/{tenant}/documents', [DocumentController::class, 'tenantIndex'])->name('tenants.documents.index')->middleware('permission:view tenants');
            Route::post('tenants/{tenant}/documents', [DocumentController::class, 'storeForTenant'])->name('tenants.documents.store')->middleware('permission:edit tenants');
            Route::get('tenants/{tenant}/documents/{document}', [DocumentController::class, 'showForTenant'])->name('tenants.documents.show')->middleware('permission:view tenants');
            Route::delete('tenants/{tenant}/documents/{document}', [DocumentController::class, 'destroyForTenant'])->name('tenants.documents.destroy')->middleware('permission:delete tenants');
            Route::post('leases/{lease}/documents', [DocumentController::class, 'storeForLease'])->name('leases.documents.store')->middleware('permission:edit leases');
            Route::get('leases/{lease}/documents/{document}', [DocumentController::class, 'showForLease'])->name('leases.documents.show')->middleware('permission:view leases');
            Route::delete('leases/{lease}/documents/{document}', [DocumentController::class, 'destroyForLease'])->name('leases.documents.destroy')->middleware('permission:delete leases');
        });

        // Rent Invoices & Billing
        Route::get('invoices', [RentInvoiceController::class, 'index'])->name('invoices.index')->middleware('permission:view invoices');
        Route::get('invoices/create', [RentInvoiceController::class, 'create'])->name('invoices.create')->middleware('permission:create invoices');
        Route::post('invoices', [RentInvoiceController::class, 'store'])->name('invoices.store')->middleware('permission:create invoices');
        Route::post('invoices/batch', [RentInvoiceController::class, 'generateBatch'])->name('invoices.batch')->middleware('permission:create invoices');
        Route::get('invoices/{invoice}', [RentInvoiceController::class, 'show'])->name('invoices.show')->middleware('permission:view invoices');
        Route::put('invoices/{invoice}/advance-adjustment', [RentInvoiceController::class, 'adjustAdvance'])->name('invoices.advance-adjustment')->middleware('permission:edit invoices');
        Route::delete('invoices/{invoice}', [RentInvoiceController::class, 'destroy'])->name('invoices.destroy')->middleware('permission:delete invoices');

        // Advance Rent Invoices (Client Meter Verification Acknowledgement)
        Route::resource('advance-invoices', AdvanceInvoiceController::class)->except(['edit', 'update'])
            ->middlewareFor(['index', 'show'], 'permission:view invoices')
            ->middlewareFor(['create', 'store'], 'permission:create invoices')
            ->middlewareFor('destroy', 'permission:delete invoices');

        // Payments Collection & Transactions
        Route::get('payments', [PaymentController::class, 'index'])->name('payments.index')->middleware('permission:view payments');
        Route::get('payments/create', [PaymentController::class, 'create'])->name('payments.create')->middleware('permission:create payments');
        Route::post('payments', [PaymentController::class, 'store'])->name('payments.store')->middleware('permission:create payments');
        Route::post('payments/{payment}/void', [PaymentController::class, 'void'])->name('payments.void')->middleware('permission:void payments');
        Route::get('payments/{payment}/receipt', [PaymentController::class, 'receipt'])->name('payments.receipt')->middleware('permission:view payments');

        // Flat Maintenance Management
        Route::resource('maintenances', MaintenanceController::class)->except('show')
            ->middlewareFor('index', 'permission:view maintenances')
            ->middlewareFor(['create', 'store'], 'permission:create maintenances')
            ->middlewareFor(['edit', 'update'], 'permission:edit maintenances')
            ->middlewareFor('destroy', 'permission:delete maintenances');

        // Building Operational Expenses (Direct & Indirect Separate Statements)
        Route::get('expenses/direct-invoice', [ExpenseController::class, 'directInvoice'])->name('expenses.direct-invoice')->middleware('permission:view expenses');
        Route::get('expenses/indirect-invoice', [ExpenseController::class, 'indirectInvoice'])->name('expenses.indirect-invoice')->middleware('permission:view expenses');
        Route::get('expenses/{expense}/voucher', [ExpenseController::class, 'voucher'])->name('expenses.voucher')->middleware('permission:view expenses');
        Route::resource('expenses', ExpenseController::class)->except('show')
            ->middlewareFor('index', 'permission:view expenses')
            ->middlewareFor(['create', 'store'], 'permission:create expenses')
            ->middlewareFor(['edit', 'update'], 'permission:edit expenses')
            ->middlewareFor('destroy', 'permission:delete expenses');

        // Financial & Collection Reports
        Route::get('reports', [ReportController::class, 'index'])->name('reports.index')->middleware('permission:view reports');
        Route::get('reports/collection', [ReportController::class, 'collection'])->name('reports.collection')->middleware('permission:view reports');
        Route::get('reports/dues', [ReportController::class, 'dueList'])->name('reports.dues')->middleware('permission:view reports');
        Route::get('reports/income-expense', [ReportController::class, 'incomeExpense'])->name('reports.income-expense')->middleware('permission:view reports');

        // Who changed what
        Route::get('audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index')->middleware('permission:view audit log');

        // Notices shown in the tenant portal
        Route::resource('notices', NoticeController::class)->only(['index', 'store', 'destroy'])
            ->middlewareFor('index', 'permission:view notices')
            ->middlewareFor('store', 'permission:create notices')
            ->middlewareFor('destroy', 'permission:delete notices');

        // Website Inquiries & Leads
        Route::get('contacts', [ContactInquiryController::class, 'index'])->name('contacts.index')->middleware('permission:view contacts');
        Route::patch('contacts/{contact}/status', [ContactInquiryController::class, 'updateStatus'])->name('contacts.status')->middleware('permission:edit contacts');
        Route::delete('contacts/{contact}', [ContactInquiryController::class, 'destroy'])->name('contacts.destroy')->middleware('permission:delete contacts');

        // Admin Profile & Account Settings
        Route::get('profile', [AdminProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('profile', [AdminProfileController::class, 'update'])->name('profile.update');
        Route::put('profile/password', [AdminProfileController::class, 'updatePassword'])->name('profile.password')->middleware('throttle:6,1,password-change');

        // User manual (PDF), for every staff member
        Route::get('manual/{language}', ManualController::class)->name('manual')->whereIn('language', ['bn', 'en']);

        // Role-Based Access Control (RBAC) Management (Admin Only)
        Route::middleware(['role:admin'])->group(function () {
            Route::resource('roles', RoleController::class)->except('show');
            Route::get('users', [UserManagementController::class, 'index'])->name('users.index');
            Route::post('users', [UserManagementController::class, 'store'])->name('users.store');
            Route::patch('users/{user}/role', [UserManagementController::class, 'updateRole'])->name('users.role');
            Route::patch('users/{user}/status', [UserManagementController::class, 'updateStatus'])->name('users.status');
        });
    });
});

// The former settings pages, now one profile page. The theme is chosen in the top bar.
Route::get('settings/{page?}', fn () => to_route('admin.profile.edit'))
    ->whereIn('page', ['profile', 'password', 'appearance'])
    ->middleware(['auth', 'auth.session', 'staff']);

require __DIR__.'/portal.php';
require __DIR__.'/auth.php';
