<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Rows outlive their notice, bill and lease: the key prevents a second sending, and a
        // notice without its row would turn into an ordinary one
        Schema::create('reminders', function (Blueprint $table) {
            $table->id();
            $table->string('key', 100)->unique(); // bill:12:first or lease:5:2027-06-30:second
            $table->foreignId('notice_id')->nullable()->constrained('notices')->nullOnDelete();
            $table->foreignId('invoice_id')->nullable()->constrained('rent_invoices')->nullOnDelete();
            $table->foreignId('lease_id')->nullable()->constrained('leases')->nullOnDelete();
            $table->date('lease_end_date')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reminders');
    }
};
