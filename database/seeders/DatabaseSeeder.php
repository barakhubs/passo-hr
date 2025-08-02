<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            PlanSeeder::class,
            UserSeeder::class,
            OrganizationSeeder::class,
            ProjectSeeder::class,
            PermissionSeeder::class,
        ]);

        $this->command->info('🎉 Database seeded successfully!');
        $this->command->info('');
        $this->command->info('Demo credentials:');
        $this->command->info('Super Admin (SaaS): superadmin@passohr.com / password');
        $this->command->info('Org Admin: admin@passohr.com / password');
        $this->command->info('HR Manager: manager@passohr.com / password');
        $this->command->info('Employee: alice@passohr.com / password');
    }
}
