<?php

use App\Http\Controllers\Admin\AdminProfileController;
use App\Http\Controllers\Admin\AdvanceInvoiceController;
use App\Http\Controllers\Admin\AdvanceRefundController;
use App\Http\Controllers\Admin\ContactInquiryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ExpenseController;
use App\Http\Controllers\Admin\FlatController;
use App\Http\Controllers\Admin\LeaseController;
use App\Http\Controllers\Admin\MaintenanceController;
use App\Http\Controllers\Admin\PaymentController;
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
Route::middleware(['auth', 'staff'])->group(function () {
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

        // Leases Management
        Route::get('leases', [LeaseController::class, 'index'])->name('leases.index')->middleware('permission:view leases');
        Route::get('leases/create', [LeaseController::class, 'create'])->name('leases.create')->middleware('permission:create leases');
        Route::post('leases', [LeaseController::class, 'store'])->name('leases.store')->middleware('permission:create leases');
        Route::get('leases/{lease}', [LeaseController::class, 'show'])->name('leases.show')->middleware('permission:view leases');
        Route::post('leases/{lease}/advance-refunds', [AdvanceRefundController::class, 'store'])->name('advance-refunds.store')->middleware('permission:refund advances');
        Route::post('advance-refunds/{advanceRefund}/void', [AdvanceRefundController::class, 'void'])->name('advance-refunds.void')->middleware('permission:refund advances');
        Route::post('leases/{lease}/terminate', [LeaseController::class, 'terminate'])->name('leases.terminate')->middleware('permission:edit leases');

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

        // Website Inquiries & Leads
        Route::get('contacts', [ContactInquiryController::class, 'index'])->name('contacts.index')->middleware('permission:view contacts');
        Route::patch('contacts/{contact}/status', [ContactInquiryController::class, 'updateStatus'])->name('contacts.status')->middleware('permission:edit contacts');
        Route::delete('contacts/{contact}', [ContactInquiryController::class, 'destroy'])->name('contacts.destroy')->middleware('permission:delete contacts');

        // Admin Profile & Account Settings
        Route::get('profile', [AdminProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('profile', [AdminProfileController::class, 'update'])->name('profile.update');
        Route::put('profile/password', [AdminProfileController::class, 'updatePassword'])->name('profile.password');

        // Role-Based Access Control (RBAC) Management (Admin Only)
        Route::middleware(['role:admin'])->group(function () {
            Route::resource('roles', RoleController::class)->except('show');
            Route::get('users', [UserManagementController::class, 'index'])->name('users.index');
            Route::post('users', [UserManagementController::class, 'store'])->name('users.store');
            Route::patch('users/{user}/role', [UserManagementController::class, 'updateRole'])->name('users.role');
            Route::patch('users/{user}/status', [UserManagementController::class, 'updateStatus'])->name('users.status');
            Route::delete('users/{user}', [UserManagementController::class, 'destroy'])->name('users.destroy');
        });
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
