<?php

namespace Database\Seeders;

use App\Models\Flat;
use App\Models\Lease;
use App\Models\RentInvoice;
use App\Models\Tenant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class ClientUttaraPropertySeeder extends Seeder
{
    public function run(): void
    {
        // Real tenants' details stay out of the repository: storage/app/private is git-ignored.
        $disk = Storage::disk('local');
        if (! $disk->exists('client-units.json')) {
            $this->command?->warn('Skipped: storage/app/private/client-units.json not found.');

            return;
        }

        $clientUnits = json_decode($disk->get('client-units.json'), true, flags: JSON_THROW_ON_ERROR);

        foreach ($clientUnits as $item) {
            // 1. Create or update Flat
            $flat = Flat::firstOrCreate(
                ['flat_number' => $item['flat_number']],
                [
                    'floor' => $item['floor'],
                    'size_sqft' => $item['flat_number'] === '54/A' ? 250 : 1250,
                    'bedrooms' => $item['flat_number'] === '54/A' ? 1 : 3,
                    'bathrooms' => $item['flat_number'] === '54/A' ? 1 : 2,
                    'balconies' => $item['flat_number'] === '54/A' ? 0 : 2,
                    'rent_cost' => $item['monthly_rent'],
                    'status' => 'occupied',
                    'description' => 'Plot No. 54, Road No. 10, Sector 10, Uttara, Dhaka-1230',
                ]
            );

            // 2. Create or update Tenant
            $tenant = Tenant::firstOrCreate(
                ['phone' => $item['phone']],
                [
                    'name' => $item['tenant_name'],
                    'email' => $item['email'],
                    'nid_passport' => 'NID-'.rand(1000000000, 9999999999),
                    'permanent_address' => 'Plot 54, Road 10, Sector 10, Uttara, Dhaka',
                    'emergency_contact' => '+8801711999999',
                    'status' => 'active',
                ]
            );

            // 3. Create or update Lease with defaults
            $lease = Lease::firstOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'flat_id' => $flat->id,
                ],
                [
                    'start_date' => $item['occupation_date'],
                    'end_date' => null,
                    'agreed_monthly_rent' => $item['monthly_rent'],
                    'default_water_bill' => $item['water_bill'],
                    'default_service_charge' => $item['service_charge'],
                    'default_gas_type' => $item['gas_type'],
                    'default_electricity_type' => $item['electricity_type'],
                    'security_deposit' => $item['monthly_rent'] * 2,
                    'advance_paid' => $item['monthly_rent'],
                    'status' => 'active',
                ]
            );

            // Update lease default values if already exists
            $lease->update([
                'default_water_bill' => $item['water_bill'],
                'default_service_charge' => $item['service_charge'],
                'default_gas_type' => $item['gas_type'],
                'default_electricity_type' => $item['electricity_type'],
                'start_date' => $item['occupation_date'],
            ]);

            // 4. Create or update Rent Invoice for September 2026 matching client Excel
            $invoiceNo = 'BILL-202609-'.str_pad((string) $item['serial'], 3, '0', STR_PAD_LEFT);
            RentInvoice::updateOrCreate(
                [
                    'lease_id' => $lease->id,
                    'billing_month' => '2026-09',
                ],
                [
                    'invoice_no' => $invoiceNo,
                    'tenant_id' => $tenant->id,
                    'rent_amount' => $item['monthly_rent'],
                    'water_bill' => $item['water_bill'],
                    'service_charge' => $item['service_charge'],
                    'gas_bill' => 0.00,
                    'gas_type' => $item['gas_type'],
                    'electricity_bill' => 0.00,
                    'electricity_type' => $item['electricity_type'],
                    'utility_charges' => $item['water_bill'] + $item['service_charge'],
                    'other_charges' => $item['other_charges'],
                    'other_charges_description' => $item['other_description'],
                    'advance_adjustment' => 0.00,
                    'discount' => 0.00,
                    'total_payable' => $item['total'],
                    'paid_amount' => 0.00,
                    'due_date' => '2026-09-07',
                    'status' => 'unpaid',
                    'created_at' => '2026-09-02 10:00:00',
                ]
            );
        }
    }
}
