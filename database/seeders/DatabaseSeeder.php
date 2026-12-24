<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            MediaSeeder::class,
            UserSeeder::class,
        ]);

        $creator = User::where('email', 'irwand@flipplay.test')->first();
        if ($creator) {
            Media::whereNull('user_id')->update(['user_id' => $creator->id]);
        }
    }
}
