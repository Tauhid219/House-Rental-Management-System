<?php

use App\Models\Expense;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    Storage::fake('local');
});

function expensePayload(array $overrides = []): array
{
    return $overrides + [
        'expense_type' => 'direct', 'category' => 'others', 'title' => 'Dish bill',
        'amount' => 500, 'expense_date' => '2026-09-05',
    ];
}

test('an uploaded voucher is stored privately, not under the public web root', function () {
    $this->actingAs(User::factory()->create())
        ->post('/admin/expenses', expensePayload(['voucher_file' => UploadedFile::fake()->create('bill.pdf', 10, 'application/pdf')]))
        ->assertRedirect();

    $path = Expense::sole()->voucher_path;
    Storage::disk('local')->assertExists($path);
    expect(Storage::disk('public')->allFiles())->toBe([]);
});

test('staff with expense access can open a voucher; guests and tenants cannot', function () {
    Storage::disk('local')->put('vouchers/bill.pdf', 'voucher-content');
    $expense = Expense::create(expensePayload(['voucher_path' => 'vouchers/bill.pdf']));
    $url = "/admin/expenses/{$expense->id}/voucher";

    $this->get($url)->assertRedirect('/login');
    $this->actingAs(User::factory()->tenant()->create())->get($url)->assertForbidden();

    $response = $this->actingAs(User::factory()->create())->get($url)->assertOk();
    expect($response->streamedContent())->toBe('voucher-content');
});

test('a missing voucher gives 404', function () {
    $user = User::factory()->create();
    $none = Expense::create(expensePayload());
    $lost = Expense::create(expensePayload(['voucher_path' => 'vouchers/lost.pdf']));

    $this->actingAs($user)->get("/admin/expenses/{$none->id}/voucher")->assertNotFound();
    $this->actingAs($user)->get("/admin/expenses/{$lost->id}/voucher")->assertNotFound();
});

test('replacing or deleting an expense removes the old private voucher', function () {
    $admin = User::factory()->admin()->create();
    Storage::disk('local')->put('vouchers/old.pdf', 'old');
    $expense = Expense::create(expensePayload(['voucher_path' => 'vouchers/old.pdf']));

    $this->actingAs($admin)->put("/admin/expenses/{$expense->id}", expensePayload([
        'voucher_file' => UploadedFile::fake()->create('new.pdf', 10, 'application/pdf'),
    ]));
    Storage::disk('local')->assertMissing('vouchers/old.pdf');

    $newPath = $expense->fresh()->voucher_path;
    Storage::disk('local')->assertExists($newPath);

    $this->actingAs($admin)->delete("/admin/expenses/{$expense->id}");
    Storage::disk('local')->assertMissing($newPath);
});

test('the migration moves existing public vouchers to private storage', function () {
    Storage::disk('public')->put('vouchers/legacy.pdf', 'legacy');
    $expense = Expense::create(expensePayload(['voucher_path' => '/storage/vouchers/legacy.pdf']));
    $lost = Expense::create(expensePayload(['voucher_path' => '/storage/vouchers/gone.pdf']));

    (require database_path('migrations/2026_12_25_000002_move_expense_vouchers_to_private_storage.php'))->up();

    expect($expense->fresh()->voucher_path)->toBe('vouchers/legacy.pdf')
        ->and($lost->fresh()->voucher_path)->toBe('/storage/vouchers/gone.pdf')
        ->and(Storage::disk('local')->get('vouchers/legacy.pdf'))->toBe('legacy');
    Storage::disk('public')->assertMissing('vouchers/legacy.pdf');
});
