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
        Schema::table('tenants', function (Blueprint $table) {
            $table->string('spouse_name')->nullable()->after('name');
            $table->string('spouse_nid')->nullable()->after('spouse_name');
            $table->string('spouse_phone')->nullable()->after('spouse_nid');
            $table->json('children')->nullable()->after('spouse_phone'); // Array of [{"name": "...", "brc": "..."}]
            $table->json('adult_members')->nullable()->after('children'); // Array of [{"name": "...", "relation": "...", "nid": "...", "phone": "..."}]
            $table->string('job_office_name')->nullable()->after('occupation'); // Name of the office
            $table->text('job_office_address')->nullable()->after('job_office_name'); // Office present address
            $table->text('present_address')->nullable()->after('permanent_address');
        });

        Schema::table('flats', function (Blueprint $table) {
            $table->string('electricity_meter_no')->nullable()->after('balconies');
            $table->string('electricity_card_no')->nullable()->after('electricity_meter_no');
            $table->string('water_meter_no')->nullable()->after('electricity_card_no');
            $table->string('gas_meter_no')->nullable()->after('water_meter_no');
            $table->string('gas_card_no')->nullable()->after('gas_meter_no');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->dropColumn([
                'spouse_name',
                'spouse_nid',
                'spouse_phone',
                'children',
                'adult_members',
                'job_office_name',
                'job_office_address',
                'present_address',
            ]);
        });

        Schema::table('flats', function (Blueprint $table) {
            $table->dropColumn([
                'electricity_meter_no',
                'electricity_card_no',
                'water_meter_no',
                'gas_meter_no',
                'gas_card_no',
            ]);
        });
    }
};
