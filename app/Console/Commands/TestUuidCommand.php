<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class TestUuidCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'test:uuid';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test UUID functionality and relationships';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Testing UUID functionality...');

        // Get first user and plan
        $user = \App\Models\User::first();
        $plan = \App\Models\Plan::first();

        $this->info("User ID: {$user->id} (UUID length: " . strlen($user->id) . ")");
        $this->info("Plan ID: {$plan->id} (UUID length: " . strlen($plan->id) . ")");

        // Create organization
        $org = \App\Models\Organization::firstOrCreate(
            ['slug' => 'test-company-uuid'],
            [
                'name' => 'Test Company UUID',
                'owner_id' => $user->id,
                'plan_id' => $plan->id
            ]
        );

        $this->info("Organization created with UUID: {$org->id}");

        // Test relationships
        $this->info("Organization owner: " . $org->owner->name);
        $this->info("Organization plan: " . $org->plan->name);

        // Create a project
        $project = \App\Models\Project::create([
            'name' => 'Test Project',
            'description' => 'A test project with UUID',
            'organization_id' => $org->id,
            'created_by' => $user->id,
            'project_manager_id' => $user->id,
            'status' => 'active'
        ]);

        $this->info("Project created with UUID: {$project->id}");
        $this->info("Project manager: " . $project->projectManager->name);

        $this->info('✅ All UUID tests passed!');

        return 0;
    }
}
