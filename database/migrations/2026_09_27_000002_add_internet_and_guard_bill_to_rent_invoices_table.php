<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('rent_invoices', function (Blueprint $table) {
            $table->decimal('internet_bill', 10, 2)->default(0.00)->after('electricity_type');
            $table->decimal('guard_bill', 10, 2)->default(0.00)->after('internet_bill');
        });

        Schema::table('leases', function (Blueprint $table) {
            $table->decimal('default_internet_bill', 10, 2)->default(0.00)->after('default_electricity_type');
            $table->decimal('default_guard_bill', 10, 2)->default(0.00)->after('default_internet_bill');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rent_invoices', function (Blueprint $table) {
            $table->dropColumn(['internet_bill', 'guard_bill']);
        });

        Schema::table('leases', function (Blueprint $table) {
            $table->dropColumn(['default_internet_bill', 'default_guard_bill']);
        });
    }
};
