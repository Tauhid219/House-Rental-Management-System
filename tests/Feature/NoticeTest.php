<?php

use App\Models\AuditLog;
use App\Models\Notice;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Carbon;
use Spatie\Permission\Models\Role;

/*
| Staff write notices, tenants read them in the portal
*/

function notice(?Tenant $for = null, array $overrides = []): Notice
{
    return Notice::create($overrides + ['title' => 'Water is off', 'body' => "From 10\nto 12", 'tenant_id' => $for?->id]);
}

beforeEach(function () {
    Carbon::setTestNow('2026-12-20 10:00');
    $this->user = portalUser();
    $this->me = $this->user->tenant;
    $this->other = portalUser('01722000000', 'B-2')->tenant;
    $this->admin = User::factory()->admin()->create();
    Carbon::setTestNow('2026-12-26 10:00');
});

test('staff write a notice to everyone or to one tenant', function () {
    $this->actingAs($this->admin);

    $this->post('/admin/notices', ['title' => 'Gas', 'body' => 'No gas on Friday', 'tenant_id' => ''])->assertSessionHasNoErrors();
    $this->post('/admin/notices', ['title' => 'Key', 'body' => 'Collect your key', 'tenant_id' => $this->me->id])->assertSessionHasNoErrors();

    [$everyone, $personal] = Notice::orderBy('id')->get()->all();
    expect($everyone->tenant_id)->toBeNull()
        ->and($everyone->created_by_user_id)->toBe($this->admin->id)
        ->and($personal->tenant_id)->toBe($this->me->id)
        ->and(AuditLog::where('subject_type', 'Notice')->count())->toBe(2);
});

test('a notice needs a title, a text and an existing tenant', function (array $form, string $field) {
    $this->actingAs($this->admin)->post('/admin/notices', $form + ['title' => 'Gas', 'body' => 'Text', 'tenant_id' => null])->assertSessionHasErrors($field);

    expect(Notice::count())->toBe(0);
})->with([
    [['title' => ''], 'title'],
    [['title' => str_repeat('a', 151)], 'title'],
    [['body' => ''], 'body'],
    [['body' => str_repeat('a', 5001)], 'body'],
    [['tenant_id' => 999], 'tenant_id'],
]);

test('a tenant sees notices to everyone and their own, newest first, with the unread ones marked', function () {
    $old = notice(null, ['title' => 'Old']);
    Carbon::setTestNow('2026-12-26 11:00');
    $mine = notice($this->me, ['title' => 'Mine']);
    notice($this->other, ['title' => 'Foreign']);
    $this->actingAs($this->user);

    expect(pageProps('/my')['unreadNotices'])->toBe(2);

    $page = pageProps('/my/notices');
    expect($page['notices'])->toEqual([
        ['id' => $mine->id, 'title' => 'Mine', 'body' => "From 10\nto 12", 'date' => '2026-12-26', 'personal' => true, 'unread' => true],
        ['id' => $old->id, 'title' => 'Old', 'body' => "From 10\nto 12", 'date' => '2026-12-26', 'personal' => false, 'unread' => true],
    ])->and($page['unreadNotices'])->toBe(0);

    expect(collect(pageProps('/my/notices')['notices'])->pluck('unread')->all())->toBe([false, false])
        ->and(pageProps('/my')['unreadNotices'])->toBe(0);
});

test('reading is counted per tenant and once', function () {
    notice();
    $this->actingAs($this->user)->get('/my/notices')->assertOk();
    $this->get('/my/notices')->assertOk();

    $this->flushSession(); // another person, another browser
    expect($this->actingAs($this->admin)->get('/admin/notices')->viewData('page')['props']['notices']['data'][0]['reads_count'])->toBe(1);
    $this->flushSession();
    expect($this->actingAs($this->other->user)->get('/my')->viewData('page')['props']['unreadNotices'])->toBe(1);
});

test('a new tenant does not see notices to everyone from before they came', function () {
    notice();
    Carbon::setTestNow('2026-12-27 09:00');
    $new = portalUser('01733000000', 'B-3');
    $new->tenant->forceFill(['created_at' => '2026-12-27 12:00'])->save();
    notice(null, ['title' => 'Same day']);

    expect(collect($this->actingAs($new)->get('/my/notices')->viewData('page')['props']['notices'])->pluck('title')->all())->toBe(['Same day']);
});

test('a tenant who has left sees only personal notices', function () {
    $this->me->update(['status' => 'past']);
    notice();
    notice($this->me, ['title' => 'Refund ready']);

    expect(collect($this->actingAs($this->user)->get('/my/notices')->viewData('page')['props']['notices'])->pluck('title')->all())->toBe(['Refund ready']);
});

test('a deleted notice is gone for tenants', function () {
    $notice = notice();
    $this->actingAs($this->user)->get('/my/notices');

    $this->flushSession(); // another person, another browser
    $this->actingAs($this->admin)->delete("/admin/notices/{$notice->id}")->assertSessionHas('success');

    $this->flushSession();
    expect($this->actingAs($this->user)->get('/my/notices')->viewData('page')['props']['notices'])->toBe([]);
});

test('managers write notices but do not delete them', function () {
    $notice = notice();
    $this->actingAs(User::factory()->create());

    $this->get('/admin/notices')->assertOk();
    $this->post('/admin/notices', ['title' => 'Gas', 'body' => 'Text'])->assertSessionHasNoErrors();
    $this->delete("/admin/notices/{$notice->id}")->assertForbidden();
});

test('the notice page does not hand tenant names to staff who may not write', function () {
    $this->actingAs(tap(User::factory()->create(['role' => 'reader']), fn () => Role::findByName('reader')->givePermissionTo('view notices')));

    expect(pageProps('/admin/notices')['tenants'])->toBe([]);
});

test('the permission migration gives managers all but deleting', function () {
    foreach (['admin', 'manager', 'auditor'] as $role) {
        Role::findOrCreate($role, 'web')->syncPermissions([]);
    }

    (require database_path('migrations/2026_12_26_000009_add_notice_permissions.php'))->up();

    expect(Role::findByName('admin')->permissions->pluck('name')->sort()->values()->all())->toBe(['create notices', 'delete notices', 'view notices'])
        ->and(Role::findByName('manager')->permissions->pluck('name')->sort()->values()->all())->toBe(['create notices', 'view notices'])
        ->and(Role::findByName('auditor')->permissions)->toHaveCount(0);
});

test('portal pages offer the portal app and other pages the admin app', function () {
    $this->get('/my/login')->assertSee('portal-manifest.json')->assertDontSee('"http://localhost/manifest.json"', false);
    $this->get('/login')->assertSee('manifest.json')->assertDontSee('portal-manifest.json');

    $manifest = json_decode(file_get_contents(public_path('portal-manifest.json')), true);
    expect($manifest)->start_url->toBe('/my')->scope->toBe('/my');
    foreach ($manifest['icons'] as $icon) {
        [$width, $height] = getimagesize(public_path($icon['src']));
        expect("{$width}x{$height}")->toBe($icon['sizes']);
    }
});

test('automatic reminders have their own tab and say whether the tenant still sees them', function () {
    notice(null, ['title' => 'Written']);
    $lease = $this->me->activeLease;
    $lease->update(['end_date' => '2027-01-31']);
    $this->artisan('reminders:send')->assertSuccessful();
    $this->actingAs($this->admin);

    $written = pageProps('/admin/notices');
    expect($written['tab'])->toBe('written')
        ->and(collect($written['notices']['data'])->pluck('title')->all())->toBe(['Written']);

    $reminders = pageProps('/admin/notices?tab=reminders');
    expect($reminders['tab'])->toBe('reminders')
        ->and($reminders['notices']['data'])->toHaveCount(1)
        ->and($reminders['notices']['data'][0]['still_shown'])->toBeTrue()
        ->and($reminders['notices']['links'][1]['url'])->toContain('tab=reminders');

    $lease->update(['status' => 'closed']);
    expect(pageProps('/admin/notices?tab=reminders')['notices']['data'][0]['still_shown'])->toBeFalse()
        ->and(pageProps('/admin/notices?tab=nonsense')['tab'])->toBe('written');
});
