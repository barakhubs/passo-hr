<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class DebugUsers extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'debug:users';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Debug user and organization data';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('=== User Debug Information ===');

        // Get all users
        $users = User::with('organizations')->get();

        $this->info("Total users in database: " . $users->count());

        foreach ($users as $user) {
            $this->info("User ID: {$user->id}");
            $this->info("Name: {$user->name}");
            $this->info("Email: {$user->email}");
            $this->info("Current Organization ID: " . ($user->current_organization_id ?? 'NULL'));
            $this->info("Organizations: " . $user->organizations->pluck('name')->implode(', '));
            $this->info("---");
        }

        // Check specific user 4
        $user4 = User::with('organizations')->find(4);
        if ($user4) {
            $this->info("=== User 4 Details ===");
            $this->info("Name: {$user4->name}");
            $this->info("Current Organization ID: " . ($user4->current_organization_id ?? 'NULL'));
            $this->info("Organizations: " . $user4->organizations->pluck('name')->implode(', '));

            // Check if user belongs to any organization
            if ($user4->organizations->isEmpty()) {
                $this->warn("User 4 doesn't belong to any organization!");
            }
        }

        return 0;
    }
}
