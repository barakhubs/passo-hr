<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class OrganizationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $superAdmin = \App\Models\User::where('email', 'superadmin@passohr.com')->first();
        $orgAdmin = \App\Models\User::where('email', 'admin@passohr.com')->first();
        $professionalPlan = \App\Models\Plan::where('slug', 'professional')->first();

        // Create main organization (use org admin as owner since super admins can't belong to orgs)
        $organization = \App\Models\Organization::create([
            'name' => 'PassoHR Demo Company',
            'slug' => 'passohr-demo',
            'description' => 'A demo company showcasing PassoHR features',
            'website' => 'https://demo.passohr.com',
            'owner_id' => $orgAdmin->id,
            'plan_id' => $professionalPlan->id,
        ]);

        // Add all users to the organization with appropriate roles
        $users = \App\Models\User::all();

        foreach ($users as $user) {
            // Skip super admins as they cannot belong to organizations
            if ($user->is_super_admin) {
                continue;
            }

            $role = 'member'; // Default role for organization members

            // Set admin role for Organization Administrator
            if ($user->job_title === 'Organization Administrator') {
                $role = 'admin';
            }

            \App\Models\OrganizationUser::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'role' => $role,
                'invited_by' => $orgAdmin->id,
                'status' => 'active',
            ]);
        }
    }
}
