<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * One invoice per lease and month, and no foreign key may cascade a deletion into the
 * billing history: deleting a tenant, flat, lease or invoice that has records now fails.
 */
return new class extends Migration
{
    /** @var list<array{string, string, string, string}> table, column, parent, previous action */
    private const FOREIGN_KEYS = [
        ['leases', 'tenant_id', 'tenants', 'cascade'],
        ['leases', 'flat_id', 'flats', 'cascade'],
        ['rent_invoices', 'lease_id', 'leases', 'cascade'],
        ['rent_invoices', 'tenant_id', 'tenants', 'cascade'],
        ['payments', 'invoice_id', 'rent_invoices', 'set null'],
        ['payments', 'lease_id', 'leases', 'cascade'],
        ['advance_invoices', 'lease_id', 'leases', 'set null'],
        ['advance_invoices', 'tenant_id', 'tenants', 'cascade'],
        ['advance_invoices', 'flat_id', 'flats', 'cascade'],
        ['maintenances', 'flat_id', 'flats', 'cascade'],
    ];

    public function up(): void
    {
        $duplicates = DB::table('rent_invoices')
            ->select('lease_id', 'billing_month')
            ->groupBy('lease_id', 'billing_month')
            ->havingRaw('COUNT(*) > 1')
            ->get();

        if ($duplicates->isNotEmpty()) {
            throw new RuntimeException('Some leases have more than one invoice for a month. Remove the duplicates, then migrate again: '
                .$duplicates->map(fn ($row) => "lease {$row->lease_id} ({$row->billing_month})")->implode(', '));
        }

        Schema::table('rent_invoices', function (Blueprint $table) {
            $table->unique(['lease_id', 'billing_month']);
        });

        foreach (self::FOREIGN_KEYS as [$table, $column, $parent]) {
            $this->replaceForeignKey($table, $column, $parent, 'restrict');
        }

        // Invoices fully covered by an advance used to stay "unpaid" with nothing left to pay.
        DB::table('rent_invoices')->where('status', '!=', 'paid')->whereColumn('paid_amount', '>=', 'total_payable')->update(['status' => 'paid']);
    }

    public function down(): void
    {
        foreach (self::FOREIGN_KEYS as [$table, $column, $parent, $previous]) {
            $this->replaceForeignKey($table, $column, $parent, $previous);
        }

        // MySQL needs another index on lease_id for the foreign key before the unique one can go.
        Schema::table('rent_invoices', function (Blueprint $table) {
            $table->index('lease_id');
        });
        Schema::table('rent_invoices', function (Blueprint $table) {
            $table->dropUnique(['lease_id', 'billing_month']);
        });
    }

    private function replaceForeignKey(string $table, string $column, string $parent, string $onDelete): void
    {
        Schema::table($table, function (Blueprint $blueprint) use ($column) {
            $blueprint->dropForeign([$column]);
        });
        Schema::table($table, function (Blueprint $blueprint) use ($column, $parent, $onDelete) {
            $blueprint->foreign($column)->references('id')->on($parent)->onDelete($onDelete);
        });
    }
};
