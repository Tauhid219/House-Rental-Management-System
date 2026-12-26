<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lease_renewals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lease_id')->constrained('leases')->restrictOnDelete();
            $table->date('previous_end_date')->nullable();
            $table->date('end_date')->nullable();
            $table->decimal('previous_rent', 10, 2);
            $table->decimal('monthly_rent', 10, 2);
            $table->string('rent_from', 7); // first billing month at the new rent, e.g. 2027-01
            $table->text('notes')->nullable();
            $table->foreignId('renewed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lease_renewals');
    }
};
