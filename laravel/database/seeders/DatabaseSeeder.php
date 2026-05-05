<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create a test user
        $user = User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name'     => 'Test User',
                'password' => Hash::make('password'),
            ]
        );

        // Create sample posts
        if ($user->posts()->count() === 0) {
            $user->posts()->createMany([
                [
                    'title'   => 'Post Pertama',
                    'content' => 'Ini adalah konten dari post pertama. Laravel Sanctum sangat mudah digunakan untuk autentikasi token-based.',
                ],
                [
                    'title'   => 'Belajar Next.js App Router',
                    'content' => 'Next.js App Router adalah cara modern untuk membangun aplikasi React dengan server-side rendering dan routing yang powerful.',
                ],
                [
                    'title'   => 'DaisyUI: Komponen UI Cantik',
                    'content' => 'DaisyUI adalah library komponen UI yang dibangun di atas Tailwind CSS. Sangat mudah digunakan dan memiliki banyak komponen siap pakai.',
                ],
            ]);
        }

        $this->command->info('Database seeded successfully!');
        $this->command->info('Test user: test@example.com / password');
    }
}
