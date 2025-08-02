<?php

namespace Database\Seeders;

use App\Models\Plan;
use App\Models\PlanFeature;
use Illuminate\Database\Seeder;

class PlanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $plans = [
            [
                'name' => 'Starter',
                'slug' => 'starter',
                'description' => 'Perfect for individuals and small teams just getting started.',
                'price' => 0.00, // Free
                'billing_interval' => 'monthly',
                'max_users' => 5,
                'max_organizations' => 1,
                'is_active' => true,
                'is_featured' => false,
                'sort_order' => 1,
                'features' => [
                    ['slug' => 'time_tracking', 'name' => 'Time Tracking', 'type' => 'boolean', 'value' => 'true', 'description' => 'Track employee time and attendance'],
                    ['slug' => 'basic_reporting', 'name' => 'Basic Reporting', 'type' => 'boolean', 'value' => 'true', 'description' => 'Basic reports and analytics'],
                    ['slug' => 'document_storage', 'name' => 'Document Storage', 'type' => 'numeric', 'value' => '1', 'description' => '1GB of document storage'],
                    ['slug' => 'email_support', 'name' => 'Email Support', 'type' => 'boolean', 'value' => 'true', 'description' => 'Email customer support'],
                ],
            ],
            [
                'name' => 'Professional',
                'slug' => 'professional',
                'description' => 'Ideal for growing businesses with advanced HR features.',
                'price' => 29.99,
                'billing_interval' => 'monthly',
                'max_users' => 25,
                'max_organizations' => 3,
                'is_active' => true,
                'is_featured' => true,
                'sort_order' => 2,
                'features' => [
                    ['slug' => 'time_tracking', 'name' => 'Time Tracking', 'type' => 'boolean', 'value' => 'true', 'description' => 'Track employee time and attendance'],
                    ['slug' => 'basic_reporting', 'name' => 'Basic Reporting', 'type' => 'boolean', 'value' => 'true', 'description' => 'Basic reports and analytics'],
                    ['slug' => 'advanced_reporting', 'name' => 'Advanced Reporting', 'type' => 'boolean', 'value' => 'true', 'description' => 'Advanced analytics and custom reports'],
                    ['slug' => 'document_storage', 'name' => 'Document Storage', 'type' => 'numeric', 'value' => '10', 'description' => '10GB of document storage'],
                    ['slug' => 'leave_management', 'name' => 'Leave Management', 'type' => 'boolean', 'value' => 'true', 'description' => 'Employee leave requests and approval'],
                    ['slug' => 'project_management', 'name' => 'Project Management', 'type' => 'boolean', 'value' => 'true', 'description' => 'Project tracking and management'],
                    ['slug' => 'email_support', 'name' => 'Email Support', 'type' => 'boolean', 'value' => 'true', 'description' => 'Email customer support'],
                    ['slug' => 'priority_support', 'name' => 'Priority Support', 'type' => 'boolean', 'value' => 'true', 'description' => 'Priority customer support'],
                ],
            ],
            [
                'name' => 'Enterprise',
                'slug' => 'enterprise',
                'description' => 'For large organizations requiring unlimited access and premium support.',
                'price' => 99.99,
                'billing_interval' => 'monthly',
                'max_users' => null, // Unlimited
                'max_organizations' => null, // Unlimited
                'is_active' => true,
                'is_featured' => false,
                'sort_order' => 3,
                'features' => [
                    ['slug' => 'time_tracking', 'name' => 'Time Tracking', 'type' => 'boolean', 'value' => 'true', 'description' => 'Track employee time and attendance'],
                    ['slug' => 'basic_reporting', 'name' => 'Basic Reporting', 'type' => 'boolean', 'value' => 'true', 'description' => 'Basic reports and analytics'],
                    ['slug' => 'advanced_reporting', 'name' => 'Advanced Reporting', 'type' => 'boolean', 'value' => 'true', 'description' => 'Advanced analytics and custom reports'],
                    ['slug' => 'document_storage', 'name' => 'Document Storage', 'type' => 'text', 'value' => 'unlimited', 'description' => 'Unlimited document storage'],
                    ['slug' => 'leave_management', 'name' => 'Leave Management', 'type' => 'boolean', 'value' => 'true', 'description' => 'Employee leave requests and approval'],
                    ['slug' => 'project_management', 'name' => 'Project Management', 'type' => 'boolean', 'value' => 'true', 'description' => 'Project tracking and management'],
                    ['slug' => 'email_support', 'name' => 'Email Support', 'type' => 'boolean', 'value' => 'true', 'description' => 'Email customer support'],
                    ['slug' => 'priority_support', 'name' => 'Priority Support', 'type' => 'boolean', 'value' => 'true', 'description' => 'Priority customer support'],
                    ['slug' => 'dedicated_support', 'name' => 'Dedicated Support Manager', 'type' => 'boolean', 'value' => 'true', 'description' => 'Dedicated customer success manager'],
                    ['slug' => 'custom_integrations', 'name' => 'Custom Integrations', 'type' => 'boolean', 'value' => 'true', 'description' => 'Custom integrations and API access'],
                    ['slug' => 'sso', 'name' => 'Single Sign-On', 'type' => 'boolean', 'value' => 'true', 'description' => 'SSO integration support'],
                ],
            ],
        ];

        foreach ($plans as $planData) {
            $features = $planData['features'];
            unset($planData['features']);

            $plan = Plan::create($planData);

            foreach ($features as $featureData) {
                \App\Models\PlanFeature::create([
                    'plan_id' => $plan->id,
                    'slug' => $featureData['slug'],
                    'name' => $featureData['name'],
                    'type' => $featureData['type'],
                    'value' => $featureData['value'],
                    'description' => $featureData['description'] ?? null,
                    'is_enabled' => true,
                ]);
            }
        }
    }
}
