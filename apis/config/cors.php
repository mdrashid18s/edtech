<?php

/*
|--------------------------------------------------------------------------
| CORS
|--------------------------------------------------------------------------
| Browsers never call this API directly: the Next.js servers call it
| server-to-server. With no allowed origins, browsers refuse to read any
| response from another site (defence against CSRF-style data theft).
*/

return [
    'paths' => ['api/*'],
    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    'allowed_origins' => [],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['Content-Type', 'Authorization', 'Accept', 'X-Client-Key'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];
