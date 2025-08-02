<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create super admin user (manages entire SaaS platform)
        $superAdmin = \App\Models\User::create([
            'name' => 'Super Admin',
            'email' => 'superadmin@passohr.com',
            'email_verified_at' => now(),
            'password' => bcrypt('password'),
            'employee_id' => 'SUPER001',
            'phone' => '+1-555-0100',
            'job_title' => 'Platform Administrator',
            'department' => 'SaaS Operations',
            'hire_date' => now()->subYears(3),
            'is_super_admin' => true,
        ]);

        // Create organization admin user (manages organization)
        $orgAdmin = \App\Models\User::create([
            'name' => 'Organization Admin',
            'email' => 'admin@passohr.com',
            'email_verified_at' => now(),
            'password' => bcrypt('password'),
            'employee_id' => 'EMP001',
            'phone' => '+1-555-0101',
            'job_title' => 'Organization Administrator',
            'department' => 'Administration',
            'hire_date' => now()->subYears(2),
            'salary' => 80000.00,
            'emergency_contact_name' => 'Emergency Contact',
            'emergency_contact_phone' => '+1-555-0102',
            'emergency_contact_relationship' => 'Spouse',
        ]);

        // Create HR manager user
        $manager = \App\Models\User::create([
            'name' => 'John Manager',
            'email' => 'manager@passohr.com',
            'email_verified_at' => now(),
            'password' => bcrypt('password'),
            'employee_id' => 'EMP002',
            'phone' => '+1-555-0103',
            'job_title' => 'HR Manager',
            'department' => 'Human Resources',
            'hire_date' => now()->subYears(1),
            'salary' => 75000.00,
            'emergency_contact_name' => 'Jane Manager',
            'emergency_contact_phone' => '+1-555-0104',
            'emergency_contact_relationship' => 'Spouse',
        ]);

        // Create regular employees
        $employees = [
            [
                'name' => 'Alice Developer',
                'email' => 'alice@passohr.com',
                'employee_id' => 'EMP003',
                'job_title' => 'Senior Developer',
                'department' => 'Engineering',
                'salary' => 85000.00,
                'phone' => '+1-555-0104',
            ],
            [
                'name' => 'Bob Designer',
                'email' => 'bob@passohr.com',
                'employee_id' => 'EMP004',
                'job_title' => 'UI/UX Designer',
                'department' => 'Design',
                'salary' => 70000.00,
                'phone' => '+1-555-0105',
            ],
            [
                'name' => 'Carol Sales',
                'email' => 'carol@passohr.com',
                'employee_id' => 'EMP005',
                'job_title' => 'Sales Representative',
                'department' => 'Sales',
                'salary' => 55000.00,
                'phone' => '+1-555-0106',
            ],
        ];

        foreach ($employees as $employeeData) {
            \App\Models\User::create([
                'name' => $employeeData['name'],
                'email' => $employeeData['email'],
                'email_verified_at' => now(),
                'password' => bcrypt('password'),
                'employee_id' => $employeeData['employee_id'],
                'phone' => $employeeData['phone'],
                'job_title' => $employeeData['job_title'],
                'department' => $employeeData['department'],
                'salary' => $employeeData['salary'],
                'hire_date' => now()->subMonths(rand(3, 18)),
            ]);
        }
    }
}
