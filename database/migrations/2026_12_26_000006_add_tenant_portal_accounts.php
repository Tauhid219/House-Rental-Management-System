<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Tenants log in to their own portal with a mobile number, and may have no email. */
return new class extends Migration
{
    public function up(): void
    {
        // Checked first, so that nothing is changed when it stops
        $shared = DB::table('tenants')
            ->whereIn('user_id', DB::table('tenants')->select('user_id')->whereNotNull('user_id')->groupBy('user_id')->havingRaw('count(*) > 1'))
            ->orderBy('user_id')
            ->get(['id', 'name', 'user_id']);

        if ($shared->isNotEmpty()) {
            throw new RuntimeException('Several tenants share one login. Clear user_id on all but one of each, then migrate again: '
                .$shared->map(fn ($tenant) => "tenant #{$tenant->id} {$tenant->name} (user #{$tenant->user_id})")->implode(', '));
        }

        Schema::table('users', function (Blueprint $table) {
            $table->string('email')->nullable()->change();
            $table->string('login_phone', 20)->nullable()->unique()->after('phone');
            $table->boolean('must_change_password')->default(false)->after('password');
        });

        Schema::table('tenants', fn (Blueprint $table) => $table->unique('user_id', 'tenants_user_id_unique'));
    }

    public function down(): void
    {
        // The foreign key needs an index. MariaDB kept its own, MySQL may have dropped it for the unique one.
        if (! Schema::hasIndex('tenants', 'tenants_user_id_foreign')) {
            Schema::table('tenants', fn (Blueprint $table) => $table->index('user_id', 'tenants_user_id_foreign'));
        }
        Schema::table('tenants', fn (Blueprint $table) => $table->dropUnique('tenants_user_id_unique'));

        // users.email stays nullable: portal accounts have none
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['login_phone']);
            $table->dropColumn(['login_phone', 'must_change_password']);
        });
    }
};
