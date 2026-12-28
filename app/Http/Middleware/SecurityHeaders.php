<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $nonce = Vite::useCspNonce();
        $response = $next($request);

        $response->headers->set('X-Frame-Options', 'SAMEORIGIN');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');

        if ($this->needsPolicy($response)) {
            $response->headers->set('Content-Security-Policy', $this->policy($nonce));
        }

        return $response;
    }

    /**
     * Only for pages: browsers' PDF viewers may break under a policy. The Vite dev server and
     * Laravel's debug page load scripts that it would block.
     */
    private function needsPolicy(Response $response): bool
    {
        return str_starts_with((string) $response->headers->get('Content-Type', 'text/html'), 'text/html')
            && ! Vite::isRunningHot()
            && ! (config('app.debug') && $response->isServerError());
    }

    private function policy(string $nonce): string
    {
        return implode('; ', [
            "default-src 'self'",
            "script-src 'self' 'nonce-{$nonce}'",
            "style-src 'self' 'unsafe-inline' https://fonts.bunny.net", // print styles and UI libraries write inline styles
            "font-src 'self' https://fonts.bunny.net",
            "img-src 'self' data: blob: https:", // a flat's pictures may be on any site
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'self'",
        ]);
    }
}
