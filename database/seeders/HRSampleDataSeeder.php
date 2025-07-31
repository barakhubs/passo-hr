<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Organization;
use App\Models\LeaveRequest;
use App\Models\EmployeeDocument;
use App\Models\TimeEntry;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class HRSampleDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create HR Admin (Organization Admin) first
        $hrAdmin = User::create([
            'name' => 'Sarah Johnson',
            'email' => 'sarah@techstartup.com',
            'password' => Hash::make('password'),
            'email_verified_at' => now(),
            'employee_id' => 'EMP001',
            'phone' => '+1-555-0101',
            'date_of_birth' => '1985-03-15',
            'hire_date' => '2020-01-15',
            'job_title' => 'HR Manager',
            'department' => 'Human Resources',
            'salary' => 75000,
            'emergency_contact_name' => 'John Johnson',
            'emergency_contact_phone' => '+1-555-0102',
            'emergency_contact_relationship' => 'Spouse',
        ]);

        // Create an organization with the HR admin as owner
        $organization = Organization::create([
            'name' => 'Tech Startup Inc.',
            'slug' => 'tech-startup-inc',
            'description' => 'A sample tech startup company',
            'owner_id' => $hrAdmin->id,
        ]);

        // Create Employees
        $employees = [
            [
                'name' => 'Mike Chen',
                'email' => 'mike@techstartup.com',
                'employee_id' => 'EMP002',
                'phone' => '+1-555-0201',
                'date_of_birth' => '1990-07-22',
                'hire_date' => '2021-03-01',
                'job_title' => 'Software Developer',
                'department' => 'Engineering',
                'salary' => 85000,
            ],
            [
                'name' => 'Emily Rodriguez',
                'email' => 'emily@techstartup.com',
                'employee_id' => 'EMP003',
                'phone' => '+1-555-0301',
                'date_of_birth' => '1988-11-08',
                'hire_date' => '2021-06-15',
                'job_title' => 'UI/UX Designer',
                'department' => 'Design',
                'salary' => 70000,
            ],
            [
                'name' => 'David Wilson',
                'email' => 'david@techstartup.com',
                'employee_id' => 'EMP004',
                'phone' => '+1-555-0401',
                'date_of_birth' => '1992-02-14',
                'hire_date' => '2022-01-10',
                'job_title' => 'Marketing Specialist',
                'department' => 'Marketing',
                'salary' => 60000,
            ],
            [
                'name' => 'Lisa Kim',
                'email' => 'lisa@techstartup.com',
                'employee_id' => 'EMP005',
                'phone' => '+1-555-0501',
                'date_of_birth' => '1987-09-30',
                'hire_date' => '2020-08-01',
                'job_title' => 'Senior Developer',
                'department' => 'Engineering',
                'salary' => 95000,
            ],
        ];

        $employeeUsers = [];
        foreach ($employees as $employeeData) {
            $user = User::create(array_merge($employeeData, [
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'emergency_contact_name' => 'Emergency Contact',
                'emergency_contact_phone' => '+1-555-9999',
                'emergency_contact_relationship' => 'Family',
            ]));
            $employeeUsers[] = $user;
        }

        // Add users to organization
        $organization->addUser($hrAdmin, 'admin');
        foreach ($employeeUsers as $user) {
            $organization->addUser($user, 'member');
        }

        // Create sample leave requests
        $leaveRequests = [
            [
                'user_id' => $employeeUsers[0]->id, // Mike
                'type' => 'vacation',
                'start_date' => now()->addDays(10),
                'end_date' => now()->addDays(14),
                'days_requested' => 5,
                'reason' => 'Family vacation to Hawaii',
                'status' => 'pending',
            ],
            [
                'user_id' => $employeeUsers[1]->id, // Emily
                'type' => 'sick',
                'start_date' => now()->subDays(3),
                'end_date' => now()->subDays(1),
                'days_requested' => 3,
                'reason' => 'Flu symptoms',
                'status' => 'approved',
                'reviewed_by' => $hrAdmin->id,
                'reviewed_at' => now()->subDays(2),
                'review_notes' => 'Get well soon!',
            ],
            [
                'user_id' => $employeeUsers[2]->id, // David
                'type' => 'personal',
                'start_date' => now()->addDays(20),
                'end_date' => now()->addDays(21),
                'days_requested' => 2,
                'reason' => 'Moving to new apartment',
                'status' => 'pending',
            ],
        ];

        foreach ($leaveRequests as $requestData) {
            LeaveRequest::create(array_merge($requestData, [
                'organization_id' => $organization->id,
            ]));
        }

        // Create sample time entries
        $timeEntries = [
            [
                'user_id' => $employeeUsers[0]->id, // Mike
                'task_title' => 'Fix user authentication bug',
                'description' => 'Investigated and fixed issue with login redirect',
                'project' => 'Auth System',
                'date' => now()->subDays(1),
                'start_time' => now()->subDays(1)->setTime(9, 0),
                'end_time' => now()->subDays(1)->setTime(11, 30),
                'duration_minutes' => 150,
                'is_billable' => true,
                'hourly_rate' => 50,
                'status' => 'stopped',
            ],
            [
                'user_id' => $employeeUsers[1]->id, // Emily
                'task_title' => 'Design new dashboard layout',
                'description' => 'Created wireframes and mockups for the new dashboard',
                'project' => 'Dashboard Redesign',
                'date' => now(),
                'start_time' => now()->setTime(8, 30),
                'end_time' => now()->setTime(12, 0),
                'duration_minutes' => 210,
                'is_billable' => true,
                'hourly_rate' => 45,
                'status' => 'stopped',
            ],
            [
                'user_id' => $employeeUsers[3]->id, // Lisa
                'task_title' => 'Code review and refactoring',
                'description' => 'Reviewing pull requests and refactoring legacy code',
                'project' => 'Code Quality',
                'date' => now(),
                'start_time' => now()->setTime(14, 0),
                'end_time' => null,
                'duration_minutes' => null,
                'is_billable' => false,
                'status' => 'running',
            ],
        ];

        foreach ($timeEntries as $entryData) {
            TimeEntry::create(array_merge($entryData, [
                'organization_id' => $organization->id,
            ]));
        }

        $this->command->info('Sample HR data created successfully!');
        $this->command->info('HR Admin: sarah@techstartup.com / password');
        $this->command->info('Employees: mike@techstartup.com, emily@techstartup.com, david@techstartup.com, lisa@techstartup.com / password');
    }
}
