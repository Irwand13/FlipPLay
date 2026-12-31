<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $media = [
            ['title' => 'Fullmetal Alchemist: Brotherhood', 'type' => 'anime', 'genre' => 'Action', 'year' => 2009, 'creator' => 'Bones', 'episodes' => 64, 'is_available' => true],
            ['title' => 'Demon Slayer: Kimetsu no Yaiba', 'type' => 'anime', 'genre' => 'Action', 'year' => 2019, 'creator' => 'ufotable', 'episodes' => 63, 'is_available' => true],
            ['title' => 'Death Note', 'type' => 'anime', 'genre' => 'Thriller', 'year' => 2006, 'creator' => 'Madhouse', 'episodes' => 37, 'is_available' => true],
            ['title' => 'Attack on Titan', 'type' => 'anime', 'genre' => 'Action', 'year' => 2013, 'creator' => 'Wit Studio', 'episodes' => 89, 'is_available' => true],
            ['title' => 'Frieren: Beyond Journey\'s End', 'type' => 'anime', 'genre' => 'Fantasy', 'year' => 2023, 'creator' => 'Madhouse', 'episodes' => 28, 'is_available' => true],
            ['title' => 'Jujutsu Kaisen', 'type' => 'anime', 'genre' => 'Action', 'year' => 2020, 'creator' => 'MAPPA', 'episodes' => 47, 'is_available' => true],
            ['title' => 'One Piece', 'type' => 'anime', 'genre' => 'Adventure', 'year' => 1999, 'creator' => 'Toei Animation', 'episodes' => 1100, 'is_available' => true],
            ['title' => 'Naruto Shippuden', 'type' => 'anime', 'genre' => 'Action', 'year' => 2007, 'creator' => 'Pierrot', 'episodes' => 500, 'is_available' => true],
            ['title' => 'Spy x Family', 'type' => 'anime', 'genre' => 'Comedy', 'year' => 2022, 'creator' => 'Wit Studio', 'episodes' => 37, 'is_available' => true],
            ['title' => 'Chainsaw Man', 'type' => 'anime', 'genre' => 'Action', 'year' => 2022, 'creator' => 'MAPPA', 'episodes' => 12, 'is_available' => true],
            ['title' => 'Vinland Saga', 'type' => 'anime', 'genre' => 'Action', 'year' => 2019, 'creator' => 'Wit Studio', 'episodes' => 48, 'is_available' => true],
            ['title' => 'Squid Game', 'type' => 'drama', 'genre' => 'Thriller', 'year' => 2021, 'creator' => 'Netflix', 'episodes' => 22, 'is_available' => true],
            ['title' => 'Crash Landing on You', 'type' => 'drama', 'genre' => 'Romance', 'year' => 2019, 'creator' => 'tvN', 'episodes' => 16, 'is_available' => true],
            ['title' => 'My Love from the Star', 'type' => 'drama', 'genre' => 'Romance', 'year' => 2013, 'creator' => 'SBS', 'episodes' => 21, 'is_available' => true],
            ['title' => 'Healer', 'type' => 'drama', 'genre' => 'Action', 'year' => 2014, 'creator' => 'KBS2', 'episodes' => 20, 'is_available' => true],
            ['title' => 'City Hunter', 'type' => 'drama', 'genre' => 'Action', 'year' => 2011, 'creator' => 'SBS', 'episodes' => 20, 'is_available' => true],
            ['title' => 'Pinocchio', 'type' => 'drama', 'genre' => 'Romance', 'year' => 2014, 'creator' => 'SBS', 'episodes' => 20, 'is_available' => true],
            ['title' => 'Secret Garden', 'type' => 'drama', 'genre' => 'Romance', 'year' => 2010, 'creator' => 'SBS', 'episodes' => 20, 'is_available' => true],
            ['title' => 'Kill Me, Heal Me', 'type' => 'drama', 'genre' => 'Romance', 'year' => 2015, 'creator' => 'MBC', 'episodes' => 20, 'is_available' => true],
            ['title' => 'The Master\'s Sun', 'type' => 'drama', 'genre' => 'Romance', 'year' => 2013, 'creator' => 'SBS', 'episodes' => 17, 'is_available' => true],
            ['title' => 'Vagabond', 'type' => 'manga', 'genre' => 'Action', 'year' => 1998, 'creator' => 'Takehiko Inoue', 'episodes' => 327, 'is_available' => true],
            ['title' => 'Berserk', 'type' => 'manga', 'genre' => 'Fantasy', 'year' => 1989, 'creator' => 'Kentaro Miura', 'episodes' => 376, 'is_available' => true],
            ['title' => 'Monster', 'type' => 'manga', 'genre' => 'Thriller', 'year' => 1994, 'creator' => 'Naoki Urasawa', 'episodes' => 162, 'is_available' => true],
            ['title' => '20th Century Boys', 'type' => 'manga', 'genre' => 'Thriller', 'year' => 1999, 'creator' => 'Naoki Urasawa', 'episodes' => 249, 'is_available' => true],
            ['title' => 'Slam Dunk', 'type' => 'manga', 'genre' => 'Sports', 'year' => 1990, 'creator' => 'Takehiko Inoue', 'episodes' => 276, 'is_available' => true],
            ['title' => 'Fullmetal Alchemist', 'type' => 'manga', 'genre' => 'Action', 'year' => 2001, 'creator' => 'Hiromu Arakawa', 'episodes' => 116, 'is_available' => true],
            ['title' => 'Akira', 'type' => 'manga', 'genre' => 'Science Fiction', 'year' => 1982, 'creator' => 'Katsuhiro Otomo', 'episodes' => 120, 'is_available' => true],
            ['title' => 'Yotsuba&!', 'type' => 'manga', 'genre' => 'Comedy', 'year' => 2003, 'creator' => 'Kiyohiko Azuma', 'episodes' => 115, 'is_available' => true],
            ['title' => 'Mushoku Tensei: Jobless Reincarnation', 'type' => 'light_novel', 'genre' => 'Fantasy', 'year' => 2014, 'creator' => 'Rifujin na Magonote', 'episodes' => 26, 'is_available' => true],
            ['title' => 'Re:Zero', 'type' => 'light_novel', 'genre' => 'Fantasy', 'year' => 2014, 'creator' => 'Tappei Nagatsuki', 'episodes' => 38, 'is_available' => true],
            ['title' => 'Sword Art Online', 'type' => 'light_novel', 'genre' => 'Action', 'year' => 2009, 'creator' => 'Reki Kawahara', 'episodes' => 28, 'is_available' => true],
            ['title' => 'Overlord', 'type' => 'light_novel', 'genre' => 'Fantasy', 'year' => 2012, 'creator' => 'Kugane Maruyama', 'episodes' => 16, 'is_available' => true],
            ['title' => 'The Apothecary Diaries', 'type' => 'light_novel', 'genre' => 'Mystery', 'year' => 2014, 'creator' => 'Natsu Hyuga', 'episodes' => 15, 'is_available' => true],
            ['title' => 'Lord of the Mysteries', 'type' => 'light_novel', 'genre' => 'Fantasy', 'year' => 2018, 'creator' => 'Cuttlefish That Loves Diving', 'episodes' => 1430, 'is_available' => true],
            ['title' => 'Classroom of the Elite', 'type' => 'light_novel', 'genre' => 'Drama', 'year' => 2015, 'creator' => 'Shogo Kinugasa', 'episodes' => 27, 'is_available' => true],
            ['title' => '86: Eighty Six', 'type' => 'light_novel', 'genre' => 'Action', 'year' => 2017, 'creator' => 'Asato Asato', 'episodes' => 13, 'is_available' => true],
            ['title' => 'Monogatari Series', 'type' => 'light_novel', 'genre' => 'Mystery', 'year' => 2006, 'creator' => 'Nisio Isin', 'episodes' => 28, 'is_available' => true],
        ];

        foreach ($media as $item) {
            Media::updateOrCreate(['title' => $item['title']], [...$item, 'status' => 'published']);
        }
    }
}
