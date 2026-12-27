<?php

/*
| Phone notifications for tenants. Without the two keys they are off. Create the keys once with
| `php artisan webpush:vapid`: new keys end every subscription.
*/
return [
    'vapid' => [
        'subject' => env('VAPID_SUBJECT'), // https: or mailto: address; APP_URL when empty
        'public_key' => env('VAPID_PUBLIC_KEY'),
        'private_key' => env('VAPID_PRIVATE_KEY'),
        'pem_file' => null,
    ],

    // The address comes from a browser, so a redirect must not lead elsewhere
    'client_options' => ['allow_redirects' => false, 'timeout' => 10],
];
