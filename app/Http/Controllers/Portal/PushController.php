<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Rules\PushEndpoint;
use App\Support\NoticePush;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/** Turns push on and off for the phone or browser in use. */
class PushController extends Controller
{
    private const MAX_DEVICES = 10;

    public function store(Request $request): Response
    {
        abort_if(NoticePush::publicKey() === null, 404);

        // Checked here, because one damaged key would stop the sending to the tenant's other devices
        $key = fn (int $length, string $start = '') => function (string $attribute, mixed $value, Closure $fail) use ($length, $start) {
            $bytes = is_string($value) ? base64_decode(strtr($value, '-_', '+/'), true) : false;

            if ($bytes === false || strlen($bytes) !== $length || ! str_starts_with($bytes, $start)) {
                $fail('This key is damaged.');
            }
        };
        $data = $request->validate([
            'endpoint' => ['bail', 'required', 'string', 'max:1024', new PushEndpoint],
            'p256dh' => ['required', $key(65, "\x04")],
            'auth' => ['required', $key(16)],
        ]);

        $user = $request->user();
        $user->updatePushSubscription($data['endpoint'], $data['p256dh'], $data['auth'], 'aes128gcm');
        $newest = $user->pushSubscriptions()->latest('id')->limit(self::MAX_DEVICES)->pluck('id');
        $user->pushSubscriptions()->whereNotIn('id', $newest)->delete();

        return response()->noContent();
    }

    public function check(Request $request): JsonResponse
    {
        $data = $request->validate(['endpoint' => ['required', 'string', 'max:1024']]);

        return response()->json(['known' => $request->user()->pushSubscriptions()->where('endpoint', $data['endpoint'])->exists()]);
    }

    public function destroy(Request $request): Response
    {
        $data = $request->validate(['endpoint' => ['required', 'string', 'max:1024']]);
        $request->user()->deletePushSubscription($data['endpoint']);

        return response()->noContent();
    }
}
