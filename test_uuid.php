<?php

require_once 'vendor/autoload.php';

$app = require_once 'bootstrap/app.php';

$user = App\Models\User::first();
$plan = App\Models\Plan::first();

$org = App\Models\Organization::create([
    'name' => 'Test Company',
    'slug' => 'test-company',
    'owner_id' => $user->id,
    'plan_id' => $plan->id
]);

echo "Organization created with UUID: " . $org->id . "\n";
echo "User ID: " . $user->id . "\n";
echo "Plan ID: " . $plan->id . "\n";

// Test relationships
echo "Organization owner: " . $org->owner->name . "\n";
echo "Organization plan: " . $org->plan->name . "\n";
