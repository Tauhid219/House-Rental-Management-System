<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Dates each use of an advance on an invoice, so reports can count it as income on that day. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('advance_adjustments', function (Blueprint $table) {
            $table->id();
            // Only unpaid invoices can be deleted; their adjustments return to the advance balance
            $table->foreignId('invoice_id')->constrained('rent_invoices')->cascadeOnDelete();
            $table->decimal('amount', 10, 2);
            $table->date('adjusted_on')->index();
            $table->foreignId('adjusted_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // Until now an adjustment could only be entered while creating the invoice
        DB::table('rent_invoices')->where('advance_adjustment', '>', 0)->orderBy('id')->each(function (object $invoice) {
            DB::table('advance_adjustments')->insert([
                'invoice_id' => $invoice->id,
                'amount' => $invoice->advance_adjustment,
                'adjusted_on' => substr($invoice->created_at ?? $invoice->billing_month.'-01', 0, 10),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('advance_adjustments');
    }
};
