<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// Otorisasi berbasis role: dipakai sesudah middleware auth:api,
// jadi pengguna sudah pasti login saat sampai di sini.
class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $user = auth('api')->user();

        if (! $user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        if ($user->role !== $role) {
            return response()->json([
                'message' => "Forbidden. Fitur ini hanya untuk role {$role}.",
            ], 403);
        }

        return $next($request);
    }
}
