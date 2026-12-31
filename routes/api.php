<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\StudioController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// ---------------------------------------------------------------------------
// Public route (tanpa login)
// ---------------------------------------------------------------------------

// Autentikasi (modul Bab 2.2).
Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login', [AuthController::class, 'login']);

// Baca katalog media + pengguna (lanjutan Modul 4).
Route::apiResource('media', MediaController::class)
    ->parameters(['media' => 'media'])
    ->only(['index', 'show']);
Route::apiResource('users', UserController::class)->only(['index', 'show']);

// ---------------------------------------------------------------------------
// Protected route (wajib Bearer token JWT: auth:api)
// ---------------------------------------------------------------------------
Route::middleware('auth:api')->group(function () {
    // Tulis media (tambah/ubah/hapus) hanya untuk pengguna yang sudah login.
    Route::apiResource('media', MediaController::class)
        ->parameters(['media' => 'media'])
        ->only(['store', 'update', 'destroy']);

    // Custom action: koleksi media milik pengguna (belongsToMany).
    // Otorisasi tambahan: hanya pemilik koleksi yang boleh mengubahnya.
    Route::post('users/{user}/collection', [UserController::class, 'addToCollection']);
    Route::delete('users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);

    // Profil pengguna yang sedang login.
    // Modul menulis dua bentuk endpoint; keduanya didaftarkan ke method yang sama.
    Route::get('me', [AuthController::class, 'me']);
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    // Creator Studio: CRUD konten + upload cover, hanya untuk role creator.
    Route::middleware('role:creator')->group(function () {
        Route::apiResource('studio/media', StudioController::class)->names('studio.media')
            ->parameters(['media' => 'media']);
        Route::patch('studio/media/{media}/status', [StudioController::class, 'updateStatus'])
            ->name('studio.media.status');
    });
});
