<?php

use App\Models\Document;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    Storage::fake('local');
    $this->actingAs(User::factory()->admin()->create());
});

function upload(string $url, string $name = 'nid.pdf', string $mime = 'application/pdf', int $kb = 10)
{
    return test()->post($url, ['category' => 'nid', 'file' => UploadedFile::fake()->create($name, $kb, $mime)]);
}

test('a document is stored privately and can be opened from its owner', function (string $owner) {
    $lease = advanceLease();
    $base = "/admin/{$owner}/".($owner === 'leases' ? $lease->id : $lease->tenant_id).'/documents';

    upload($base)->assertSessionHasNoErrors();

    $document = Document::sole();
    Storage::disk('local')->assertExists($document->path);
    expect(Storage::disk('public')->allFiles())->toBe([])
        ->and($document->original_name)->toBe('nid.pdf')
        ->and($document->uploaded_by_user_id)->toBe(auth()->id());

    $this->get("{$base}/{$document->id}")->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('Cache-Control', 'no-store, private');
})->with(['tenants', 'leases']);

test('the pages list documents without revealing where the files are', function () {
    $lease = advanceLease();
    upload("/admin/tenants/{$lease->tenant_id}/documents");
    upload("/admin/leases/{$lease->id}/documents", 'agreement.pdf');

    $tenantDocs = pageProps("/admin/tenants/{$lease->tenant_id}/documents")['documents'];
    $leaseDocs = pageProps("/admin/leases/{$lease->id}")['lease']['documents'];
    expect($tenantDocs)->toHaveCount(1)->and($tenantDocs[0])->not->toHaveKey('path')
        ->and($leaseDocs)->toHaveCount(1)->and($leaseDocs[0]['original_name'])->toBe('agreement.pdf');
});

test('a document cannot be reached through another owner', function () {
    $lease = advanceLease();
    $other = advanceLease(0, 'B-2');
    upload("/admin/tenants/{$lease->tenant_id}/documents");
    $id = Document::sole()->id;

    $this->get("/admin/tenants/{$other->tenant_id}/documents/{$id}")->assertNotFound();
    $this->get("/admin/leases/{$lease->id}/documents/{$id}")->assertNotFound();
    $this->delete("/admin/tenants/{$other->tenant_id}/documents/{$id}")->assertNotFound();
    expect(Document::count())->toBe(1);
});

test('only pdf and image files within the size limit are accepted', function (string $name, string $mime, int $kb) {
    upload('/admin/tenants/'.advanceLease()->tenant_id.'/documents', $name, $mime, $kb)->assertSessionHasErrors('file');

    expect(Document::count())->toBe(0)->and(Storage::disk('local')->allFiles())->toBe([]);
})->with([
    ['page.html', 'text/html', 5],
    ['shell.php', 'application/x-php', 5],
    ['logo.svg', 'image/svg+xml', 5],
    ['huge.pdf', 'application/pdf', 2049],
    ['huge.jpg', 'image/jpeg', 2049],
]);

test('a file of exactly 2 MB is accepted', function () {
    upload('/admin/tenants/'.advanceLease()->tenant_id.'/documents', 'scan.pdf', 'application/pdf', 2048)->assertSessionHasNoErrors();

    expect(Document::count())->toBe(1);
});

test('a manager can add and open documents but not delete them; guests and tenants see nothing', function () {
    $lease = advanceLease();
    $base = "/admin/tenants/{$lease->tenant_id}/documents";
    $this->actingAs(User::factory()->create());
    upload($base)->assertSessionHasNoErrors();
    $url = "{$base}/".Document::sole()->id;

    $this->get($url)->assertOk();
    $this->delete($url)->assertForbidden();

    $this->actingAs(User::factory()->tenant()->create())->get($url)->assertForbidden();
    auth()->logout();
    $this->get($url)->assertRedirect('/login');
});

test('deleting a document or its tenant removes the file', function () {
    $tenant = Tenant::create(['name' => 'New', 'nid_passport' => 'N-1', 'phone' => '017', 'status' => 'active']);
    $base = "/admin/tenants/{$tenant->id}/documents";
    upload($base);
    upload($base, 'photo.jpg', 'image/jpeg');

    $this->delete("{$base}/".Document::first()->id)->assertSessionHas('success');
    expect(Storage::disk('local')->allFiles())->toHaveCount(1);

    $this->delete("/admin/tenants/{$tenant->id}")->assertSessionHas('success');
    expect(Document::count())->toBe(0)->and(Storage::disk('local')->allFiles())->toBe([]);
});
