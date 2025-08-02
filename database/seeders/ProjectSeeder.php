<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ProjectSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $organization = \App\Models\Organization::first();
        $orgAdmin = \App\Models\User::where('email', 'admin@passohr.com')->first();
        $manager = \App\Models\User::where('email', 'manager@passohr.com')->first();
        $alice = \App\Models\User::where('email', 'alice@passohr.com')->first();

        $projects = [
            [
                'name' => 'Website Redesign',
                'description' => 'Complete redesign of company website with modern UI/UX',
                'status' => 'active',
                'priority' => 'high',
                'start_date' => now()->subDays(30),
                'end_date' => now()->addDays(60),
                'budget' => 25000.00,
                'client' => 'Internal',
                'color' => '#3B82F6',
                'organization_id' => $organization->id,
                'created_by' => $orgAdmin->id,
                'project_manager_id' => $manager->id,
            ],
            [
                'name' => 'Mobile App Development',
                'description' => 'Native mobile application for iOS and Android',
                'status' => 'active',
                'priority' => 'medium',
                'start_date' => now()->subDays(15),
                'end_date' => now()->addDays(120),
                'budget' => 50000.00,
                'client' => 'External Client Corp',
                'color' => '#10B981',
                'organization_id' => $organization->id,
                'created_by' => $orgAdmin->id,
                'project_manager_id' => $alice->id,
            ],
            [
                'name' => 'HR System Integration',
                'description' => 'Integration with existing payroll and benefits systems',
                'status' => 'completed',
                'priority' => 'medium',
                'start_date' => now()->subDays(90),
                'end_date' => now()->subDays(10),
                'budget' => 15000.00,
                'client' => 'Internal',
                'color' => '#8B5CF6',
                'organization_id' => $organization->id,
                'created_by' => $orgAdmin->id,
                'project_manager_id' => $manager->id,
            ],
        ];

        foreach ($projects as $projectData) {
            \App\Models\Project::create($projectData);
        }
    }
}
