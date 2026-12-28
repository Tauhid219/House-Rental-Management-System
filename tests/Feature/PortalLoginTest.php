<?php

use App\Models\User;
use App\Support\PortalAccess;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Route;

/*
| Tenants log in with their mobile number
*/

function portalLogin(string $phone = '01711000000', string $password = 'secret-pass')
{
    return test()->post('/my/login', ['phone' => $phone, 'password' => $password]);
}

test('a tenant logs in with the number in any form', function (string $phone) {
    $user = portalUser();

    portalLogin($phone)->assertRedirect('/my');

    $this->assertAuthenticatedAs($user);
    $this->get('/my')->assertOk();
})->with(['01711000000', '+880 1711-000000', '০১৭১১০০০০০০']);

test('a wrong number, a wrong password and a staff account get the same answer', function () {
    portalUser();
    $staff = User::factory()->create(['phone' => '01799000000']);
    $staff->forceFill(['login_phone' => '8801799000000'])->save();

    $answers = collect([['01711000000', 'wrong-pass'], ['01755000000', 'secret-pass'], ['01799000000', 'password'], ['017', 'x']])
        ->map(function ($try) {
            portalLogin(...$try)->assertSessionHasErrors('phone');

            return session('errors')->first('phone');
        });

    expect($answers->unique())->toHaveCount(1);
    $this->assertGuest();
});

test('an account that is turned off is told so only after the right password', function () {
    $user = portalUser();
    PortalAccess::turnOff($user->tenant);

    portalLogin(password: 'wrong-pass');
    $wrong = session('errors')->first('phone');
    portalLogin();

    expect(session('errors')->first('phone'))->not->toBe($wrong);
    $this->assertGuest();
});

test('the sixth attempt in a minute is refused, even with the right password', function () {
    portalUser();
    foreach (range(1, 5) as $i) {
        portalLogin(password: 'wrong-pass');
    }

    portalLogin()->assertSessionHasErrors('phone');
    $this->assertGuest();

    $this->travel(61)->seconds();
    portalLogin()->assertRedirect('/my');
});

test('a number is locked after 30 failures an hour from any address', function () {
    portalUser();
    foreach (range(1, 30) as $i) {
        $this->withServerVariables(['REMOTE_ADDR' => "10.0.0.{$i}"]);
        portalLogin(password: 'wrong-pass');
    }

    $this->withServerVariables(['REMOTE_ADDR' => '10.0.1.1']);
    portalLogin()->assertSessionHasErrors('phone');
    $this->assertGuest();
});

test('the staff login still refuses tenants', function () {
    $user = portalUser();
    $user->update(['email' => 'tenant@example.com']);

    $this->post('/login', ['email' => 'tenant@example.com', 'password' => 'secret-pass'])->assertSessionHasErrors('email');
    $this->post('/login', ['email' => '01711000000', 'password' => 'secret-pass'])->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('the forgotten password form sends nothing to tenants and says the same', function () {
    Notification::fake();
    $tenant = User::factory()->tenant()->create();
    $staff = User::factory()->create();

    $this->post('/forgot-password', ['email' => $tenant->email])->assertSessionHas('status');
    $answer = session('status');
    $this->post('/forgot-password', ['email' => $staff->email])->assertSessionHas('status', $answer);

    Notification::assertNotSentTo($tenant, ResetPassword::class);
    Notification::assertSentTo($staff, ResetPassword::class);
});

/*
| Who may open the portal
*/

$pages = fn () => collect(Route::getRoutes()->getRoutes())
    ->filter(fn ($route) => str_starts_with((string) $route->getName(), 'portal.') && ! str_starts_with($route->getName(), 'portal.login'));

test('every portal route checks the tenant', function () use ($pages) {
    expect($pages())->not->toBeEmpty();
    foreach ($pages() as $route) {
        expect($route->gatherMiddleware())->toContain('auth', 'portal', 'auth.session');
        if (! str_starts_with($route->getName(), 'portal.password') && $route->getName() !== 'portal.logout') {
            expect($route->gatherMiddleware())->toContain('portal.password');
        }
    }
});

test('guests go to the login of the area they opened', function () {
    $this->get('/my')->assertRedirect('/my/login');
    $this->get('/my/password')->assertRedirect('/my/login');
    $this->get('/dashboard')->assertRedirect('/login');
});

test('staff are sent to the dashboard and tenants stay out of the admin area', function () {
    $this->actingAs(User::factory()->create())->get('/my')->assertRedirect('/dashboard');

    $this->flushSession(); // another person, another browser
    $user = portalUser();
    $this->actingAs($user)->get('/dashboard')->assertForbidden();
    $this->get('/my/login')->assertRedirect('/my');
    $this->get('/login')->assertRedirect('/my');
});

test('a tenant without access, without a number or without a tenant record is logged out', function (Closure $break) {
    $user = portalUser();
    $this->actingAs($user)->get('/my')->assertOk();
    $break($user);
    Auth::forgetGuards();

    $this->actingAs($user->fresh())->get('/my')->assertRedirect('/my/login');

    $this->assertGuest();
})->with([
    'turned off' => [fn (User $user) => PortalAccess::turnOff($user->tenant)],
    'no number' => [fn (User $user) => $user->forceFill(['login_phone' => null])->save()],
    'no tenant' => [fn (User $user) => $user->tenant->forceFill(['user_id' => null])->save()],
]);

test('portal pages share only the name of the tenant', function () {
    $props = $this->actingAs(portalUser())->get('/my')->viewData('page')['props'];

    expect($props['auth'])->toBe(['user' => ['name' => 'Tenant B-1']])
        ->and($props)->not->toHaveKey('quote');
});

/*
| Passwords
*/

test('a temporary password must be changed before anything else', function () {
    $user = portalUser();
    $temporary = PortalAccess::turnOn($user->tenant);
    portalLogin(password: $temporary)->assertRedirect('/my');
    $this->get('/my')->assertRedirect('/my/password');
    $this->get('/my/password')->assertOk();

    $this->put('/my/password', ['password' => $temporary, 'password_confirmation' => $temporary])->assertSessionHasErrors('password');
    $this->put('/my/password', ['password' => 'short', 'password_confirmation' => 'short'])->assertSessionHasErrors('password');
    $this->put('/my/password', ['password' => 'my-new-pass', 'password_confirmation' => 'other-pass'])->assertSessionHasErrors('password');
    $this->put('/my/password', ['password' => 'my-new-pass', 'password_confirmation' => 'my-new-pass'])->assertRedirect('/my');

    $this->get('/my')->assertOk();
    expect(Hash::check('my-new-pass', $user->fresh()->password))->toBeTrue()
        ->and($user->fresh()->must_change_password)->toBeFalse();
});

test('changing a password later needs the current one', function () {
    $user = portalUser();
    $new = ['password' => 'my-new-pass', 'password_confirmation' => 'my-new-pass'];
    $this->actingAs($user);

    $this->put('/my/password', $new)->assertSessionHasErrors('current_password');
    $this->put('/my/password', $new + ['current_password' => 'wrong-pass'])->assertSessionHasErrors('current_password');
    $this->put('/my/password', $new + ['current_password' => 'secret-pass'])->assertSessionHasNoErrors();

    $this->get('/my')->assertOk();
});

test('a reset ends the sessions that are open', function () {
    $user = portalUser();
    portalLogin();
    $this->get('/my')->assertOk();
    $token = $user->fresh()->remember_token;

    PortalAccess::turnOn($user->tenant);
    Auth::forgetGuards();

    $this->get('/my/password')->assertRedirect('/my/login');
    $this->assertGuest();
    expect($user->fresh()->remember_token)->not->toBe($token);
});

test('logging out returns to the portal login', function () {
    $this->actingAs(portalUser())->post('/my/logout')->assertRedirect('/my/login');

    $this->assertGuest();
});
