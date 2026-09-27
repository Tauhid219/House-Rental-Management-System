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
        Schema::create('advance_invoices', function (Blueprint $table) {
            $table->id();
            $table->string('advance_no')->unique(); // e.g. ADV-202609-0001
            $table->foreignId('lease_id')->nullable()->constrained('leases')->nullOnDelete();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('flat_id')->constrained('flats')->cascadeOnDelete();
            $table->decimal('amount', 10, 2);
            $table->enum('payment_method', ['cash', 'cheque', 'mfs', 'bank', 'other'])->default('cash');
            $table->string('transaction_id')->nullable(); // Txn ID or Cheque No
            $table->date('payment_date');
            // Crucial meter details snapshot from Flat to prevent mix-ups as requested by client
            $table->string('electricity_meter_no')->nullable();
            $table->string('electricity_card_no')->nullable();
            $table->string('water_meter_no')->nullable();
            $table->string('gas_meter_no')->nullable();
            $table->string('gas_card_no')->nullable();
            $table->foreignId('received_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('advance_invoices');
    }
};
