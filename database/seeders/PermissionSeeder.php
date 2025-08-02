<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create permissions for HR system
        $permissions = [
            // Organization management
            'manage organizations',
            'view organization analytics',

            // User management
            'manage users',
            'view users',
            'invite users',

            // Project management
            'manage projects',
            'view projects',
            'assign project members',

            // Time tracking
            'manage time entries',
            'view time entries',
            'approve time entries',

            // Leave management
            'manage leave requests',
            'view leave requests',
            'approve leave requests',

            // Document management
            'manage documents',
            'view documents',
            'upload documents',

            // Billing and subscriptions
            'manage billing',
            'view billing',

            // System administration
            'manage system settings',
            'view system analytics',
        ];

        foreach ($permissions as $permission) {
            \Spatie\Permission\Models\Permission::firstOrCreate(['name' => $permission]);
        }

        // Create roles
        $superAdminRole = \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'super-admin']);
        $adminRole = \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'admin']);
        $memberRole = \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'member']);

        // Assign permissions to roles
        $superAdminRole->syncPermissions($permissions); // Super admin gets all permissions

        $adminRole->syncPermissions([
            'manage users',
            'view users',
            'invite users',
            'manage projects',
            'view projects',
            'assign project members',
            'manage time entries',
            'view time entries',
            'approve time entries',
            'manage leave requests',
            'view leave requests',
            'approve leave requests',
            'manage documents',
            'view documents',
            'upload documents',
            'view organization analytics',
        ]);

        $memberRole->syncPermissions([
            'view users',
            'view projects',
            'manage time entries',
            'view time entries',
            'manage leave requests',
            'view leave requests',
            'view documents',
            'upload documents',
        ]);

        // Assign roles to existing users
        $superAdmin = \App\Models\User::where('email', 'superadmin@passohr.com')->first();
        $orgAdmin = \App\Models\User::where('email', 'admin@passohr.com')->first();
        $manager = \App\Models\User::where('email', 'manager@passohr.com')->first();
        $alice = \App\Models\User::where('email', 'alice@passohr.com')->first();
        $bob = \App\Models\User::where('email', 'bob@passohr.com')->first();
        $carol = \App\Models\User::where('email', 'carol@passohr.com')->first();

        if ($superAdmin) $superAdmin->assignRole('super-admin');
        if ($orgAdmin) $orgAdmin->assignRole('admin');
        if ($manager) $manager->assignRole('member');
        if ($alice) $alice->assignRole('member');
        if ($bob) $bob->assignRole('member');
        if ($carol) $carol->assignRole('member');
    }
}
