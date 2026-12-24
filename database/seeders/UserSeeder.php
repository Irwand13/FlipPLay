<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $irwand = User::firstOrNew(['email' => 'irwand@flipplay.test']);
        $irwand->forceFill([
            'name' => 'Irwand',
            'password' => Hash::make('password'),
            'role' => 'creator',
        ])->save();

        $vio = User::firstOrNew(['email' => 'vio@flipplay.test']);
        $vio->forceFill([
            'name' => 'Vio',
            'password' => Hash::make('password'),
            'role' => 'user',
        ])->save();

        $irwand->media()->syncWithoutDetaching(
            Media::whereIn('title', ['Fullmetal Alchemist: Brotherhood', 'Death Note'])->pluck('id')
        );

        $vio->media()->syncWithoutDetaching(
            Media::whereIn('title', ['Demon Slayer: Kimetsu no Yaiba', 'Crash Landing on You'])->pluck('id')
        );
    }
}
