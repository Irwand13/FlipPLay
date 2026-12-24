<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => 'FlipPlay API',
        'status' => 'ok',
        'catalog' => url('/api/media'),
    ]);
});
