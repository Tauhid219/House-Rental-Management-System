<?php

use App\Models\User;

test('any staff member can open the manual in both languages', function (string $language) {
    $response = $this->actingAs(User::factory()->create(['role' => 'caretaker']))->get("/admin/manual/{$language}");

    $response->assertOk()->assertHeader('Content-Type', 'application/pdf');
    expect($response->headers->get('Content-Disposition'))->toStartWith('inline')
        ->and($response->baseResponse->getFile()->getFilename())->toBe("user-manual-{$language}.pdf");
})->with(['bn', 'en']);

test('there is no manual in another language', function () {
    $this->actingAs(User::factory()->admin()->create())->get('/admin/manual/fr')->assertNotFound();
});

test('the manual is not open to guests', function () {
    $this->get('/admin/manual/bn')->assertRedirect('/login');
});

test('the manual is not open to tenants', function () {
    $response = $this->actingAs(portalUser())->get('/admin/manual/bn');

    expect($response->status())->toBeIn([302, 403]);
});
