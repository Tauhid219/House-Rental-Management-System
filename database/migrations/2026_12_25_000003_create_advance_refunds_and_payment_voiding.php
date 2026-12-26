<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('advance_refunds', function (Blueprint $table) {
            $table->id();
            $table->string('refund_no')->unique(); // e.g. REF-202612-0001
            $table->foreignId('lease_id')->constrained('leases')->restrictOnDelete();
            $table->decimal('amount', 10, 2);
            $table->enum('payment_method', ['cash', 'cheque', 'mfs', 'bank', 'other'])->default('cash');
            $table->string('transaction_id')->nullable();
            $table->date('refund_date');
            $table->foreignId('refunded_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $this->voidColumns($table);
            $table->timestamps();
        });

        Schema::table('payments', function (Blueprint $table) {
            $this->voidColumns($table);
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign(['voided_by_user_id']);
        });
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn(['voided_at', 'voided_by_user_id', 'void_reason']);
        });

        Schema::dropIfExists('advance_refunds');
    }

    private function voidColumns(Blueprint $table): void
    {
        $table->timestamp('voided_at')->nullable();
        $table->foreignId('voided_by_user_id')->nullable()->constrained('users')->nullOnDelete();
        $table->string('void_reason')->nullable();
    }
};
