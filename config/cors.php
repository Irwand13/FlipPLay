<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS)
    |--------------------------------------------------------------------------
    |
    | Origin frontend yang diizinkan memanggil API ini. Untuk demo Modul 5,
    | frontend umumnya jalan di http://localhost:5173 (Vite) atau http://127.0.0.1:5500 (frontend statis).
    | Bila frontend jalan di port lain, ubah CORS_ALLOWED_ORIGINS di .env
    | (pisahkan beberapa origin dengan koma). Tanpa frontend terpisah,
    | konfigurasi ini tidak berpengaruh pada pengujian Postman.
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => explode(',', env('CORS_ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5500,http://localhost:5500,https://flipplay-frontend-sigma.vercel.app')),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];

