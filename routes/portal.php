<?php

use App\Http\Controllers\Portal\AccountController;
use App\Http\Controllers\Portal\BillController;
use App\Http\Controllers\Portal\HomeController;
use App\Http\Controllers\Portal\NoticeController;
use App\Http\Controllers\Portal\PasswordController;
use App\Http\Controllers\Portal\PaymentController;
use App\Http\Controllers\Portal\PushController;
use App\Http\Controllers\Portal\SessionController;
use Illuminate\Support\Facades\Route;

/*
| The tenant portal. Start every query from the logged-in user's tenant, never take a tenant
| id from the URL, and send named fields instead of whole models.
*/
Route::prefix('my')->name('portal.')->group(function () {
    Route::middleware('guest')->group(function () {
        Route::get('login', [SessionController::class, 'create'])->name('login');
        Route::post('login', [SessionController::class, 'store'])->name('login.store');
    });

    Route::middleware(['auth', 'portal', 'auth.session'])->group(function () {
        Route::get('password', [PasswordController::class, 'edit'])->name('password.edit');
        Route::put('password', [PasswordController::class, 'update'])->name('password.update')->middleware('throttle:10,1');
        Route::post('logout', [SessionController::class, 'destroy'])->name('logout');

        Route::middleware('portal.password')->group(function () {
            Route::get('/', HomeController::class)->name('home');
            Route::get('account', AccountController::class)->name('account');
            Route::get('bills', [BillController::class, 'index'])->name('bills.index');
            Route::get('bills/{invoice}', [BillController::class, 'show'])->name('bills.show')->whereNumber('invoice');
            Route::get('notices', NoticeController::class)->name('notices.index');
            Route::get('payments', [PaymentController::class, 'index'])->name('payments.index');
            Route::get('payments/{payment}', [PaymentController::class, 'show'])->name('payments.show')->whereNumber('payment');
            Route::get('advances/{advance}', [PaymentController::class, 'showAdvance'])->name('advances.show')->whereNumber('advance');

            // Notifications on the phone or browser in use
            Route::middleware('throttle:30,1')->group(function () {
                Route::post('push', [PushController::class, 'store'])->name('push.store');
                Route::post('push/check', [PushController::class, 'check'])->name('push.check');
                Route::delete('push', [PushController::class, 'destroy'])->name('push.destroy');
            });
        });
    });
});
