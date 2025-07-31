<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        $employees = $organization->users()
            ->select([
                'users.*',
                'organization_users.role',
                'organization_users.joined_at'
            ])
            ->orderBy('name')
            ->get();

        return Inertia::render('HR/Employees/Index', [
            'employees' => $employees,
            'organization' => $organization,
        ]);
    }

    public function show(Request $request, User $user)
    {
        $currentUser = $request->user();
        $organization = $currentUser->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        // Check if user belongs to this organization
        if (!$organization->users()->where('users.id', $user->id)->exists()) {
            abort(404);
        }

        // Load user with organization pivot data
        $user->load(['organizations' => function ($query) use ($organization) {
            $query->where('organization_id', $organization->id);
        }]);

        // Load related HR data
        $user->load([
            'leaveRequests' => function ($query) use ($organization) {
                $query->where('organization_id', $organization->id)
                    ->orderBy('created_at', 'desc')
                    ->limit(10);
            },
            'documents' => function ($query) use ($organization) {
                $query->where('organization_id', $organization->id)
                    ->orderBy('created_at', 'desc');
            },
            'timeEntries' => function ($query) use ($organization) {
                $query->where('organization_id', $organization->id)
                    ->orderBy('date', 'desc')
                    ->limit(10);
            }
        ]);

        return Inertia::render('HR/Employees/Show', [
            'employee' => $user,
            'organization' => $organization,
            'upcomingBirthday' => $user->getUpcomingBirthday(),
            'workAnniversary' => $user->getWorkAnniversary(),
            'yearsOfService' => $user->getYearsOfService(),
        ]);
    }

    public function edit(Request $request, User $user)
    {
        $currentUser = $request->user();
        $organization = $currentUser->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        // Check if user belongs to this organization and current user is admin
        if (
            !$organization->users()->where('users.id', $user->id)->exists() ||
            !$currentUser->isAdminOf($organization)
        ) {
            abort(403);
        }

        return Inertia::render('HR/Employees/Edit', [
            'employee' => $user,
            'organization' => $organization,
        ]);
    }

    public function update(Request $request, User $user)
    {
        $currentUser = $request->user();
        $organization = $currentUser->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        // Check permissions
        if (
            !$organization->users()->where('users.id', $user->id)->exists() ||
            !$currentUser->isAdminOf($organization)
        ) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $user->id,
            'employee_id' => 'nullable|string|max:50|unique:users,employee_id,' . $user->id,
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'date_of_birth' => 'nullable|date|before:today',
            'hire_date' => 'nullable|date',
            'job_title' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'salary' => 'nullable|numeric|min:0',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_phone' => 'nullable|string|max:20',
            'emergency_contact_relationship' => 'nullable|string|max:100',
        ]);

        $user->update($validated);

        return redirect()->route('hr.employees.show', $user)
            ->with('success', 'Employee information updated successfully.');
    }
}
