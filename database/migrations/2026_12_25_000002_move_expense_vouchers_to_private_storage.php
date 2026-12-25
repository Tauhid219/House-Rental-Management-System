<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Vouchers used to be saved on the public disk, readable by anyone with the link. Move them
 * to private storage, where they are only served through admin.expenses.voucher.
 */
return new class extends Migration
{
    public function up(): void
    {
        $this->move('public', 'local', '/storage/', '');
    }

    public function down(): void
    {
        $this->move('local', 'public', '', '/storage/');
    }

    private function move(string $from, string $to, string $oldPrefix, string $newPrefix): void
    {
        $expenses = DB::table('expenses')->where('voucher_path', 'like', $oldPrefix.'vouchers/%')->get(['id', 'voucher_path']);

        foreach ($expenses as $expense) {
            $path = substr($expense->voucher_path, strlen($oldPrefix));

            // A record whose file is already lost is left as it was.
            if (! Storage::disk($from)->exists($path)) {
                continue;
            }

            // Remove the original only once the copy and the new path are safely in place.
            if (! Storage::disk($to)->put($path, Storage::disk($from)->get($path))) {
                throw new RuntimeException("Could not copy voucher {$path} to the {$to} disk.");
            }
            DB::table('expenses')->where('id', $expense->id)->update(['voucher_path' => $newPrefix.$path]);
            Storage::disk($from)->delete($path);
        }
    }
};
