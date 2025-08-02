<?php

namespace App\Http\Controllers\HR\ProjectManager;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class TeamController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        // Get projects where the user is the project manager
        $managedProjects = Project::where('project_manager_id', $user->id)
            ->with(['users' => function ($query) {
                $query->select('users.id', 'users.name', 'users.email', 'users.employee_id', 'users.job_title', 'users.department')
                    ->withPivot('role');
            }])
            ->get();

        // Collect all team members across all managed projects (excluding project manager)
        $teamMembers = collect();
        foreach ($managedProjects as $project) {
            foreach ($project->users as $member) {
                // Exclude the project manager from the team members list
                if ($member->id !== $user->id && !$teamMembers->contains('id', $member->id)) {
                    $teamMembers->push([
                        'id' => $member->id,
                        'name' => $member->name,
                        'email' => $member->email,
                        'employee_id' => $member->employee_id,
                        'job_title' => $member->job_title,
                        'department' => $member->department,
                        'role' => $member->pivot->role,
                        'projects' => $managedProjects->filter(function ($proj) use ($member) {
                            return $proj->users->contains('id', $member->id);
                        })->map(function ($proj) {
                            return [
                                'id' => $proj->id,
                                'name' => $proj->name,
                                'description' => $proj->description,
                            ];
                        })->values()
                    ]);
                }
            }
        }

        // Debug: Check user's organization status
        Log::info('User organization debug:', [
            'user_id' => $user->id,
            'user_name' => $user->name,
            'current_organization_id' => $user->current_organization_id,
            'user_organizations' => $user->organizations->pluck('name', 'id')->toArray(),
            'all_users_in_db' => \App\Models\User::count()
        ]);

        // Get all users in the organization that can be added to projects
        // If user doesn't have current_organization_id, let's get users from their organizations
        if ($user->current_organization_id) {
            $availableUsers = \App\Models\User::where('current_organization_id', $user->current_organization_id)
                ->where('id', '!=', $user->id) // Exclude the project manager
                ->select('id', 'name', 'email', 'job_title', 'department')
                ->orderBy('name')
                ->get();
        } else {
            // Fallback: Get users from organizations the user belongs to
            $organizationIds = $user->organizations->pluck('id');
            if ($organizationIds->isNotEmpty()) {
                $availableUsers = \App\Models\User::whereHas('organizations', function ($query) use ($organizationIds) {
                    $query->whereIn('organizations.id', $organizationIds);
                })
                    ->where('id', '!=', $user->id) // Exclude the project manager
                    ->select('id', 'name', 'email', 'job_title', 'department')
                    ->orderBy('name')
                    ->get();
            } else {
                // No organization found, return empty collection
                $availableUsers = collect();
            }
        }

        // Debug: Log the available users
        Log::info('Available users for project manager:', [
            'user_id' => $user->id,
            'organization_id' => $user->current_organization_id,
            'available_users_count' => $availableUsers->count(),
            'available_users' => $availableUsers->toArray()
        ]);

        return Inertia::render('HR/ProjectManager/Team/Index', [
            'teamMembers' => $teamMembers,
            'managedProjects' => $managedProjects->map(function ($project) {
                return [
                    'id' => $project->id,
                    'name' => $project->name,
                    'description' => $project->description,
                    'members_count' => $project->users->count(),
                ];
            }),
            'availableUsers' => $availableUsers,
        ]);
    }

    public function show(User $user)
    {
        $currentUser = Auth::user();

        // Verify that the current user is a project manager for projects containing this user
        $managedProjects = Project::where('project_manager_id', $currentUser->id)
            ->whereHas('users', function ($query) use ($user) {
                $query->where('users.id', $user->id);
            })
            ->with(['users'])
            ->get();

        if ($managedProjects->isEmpty()) {
            abort(403, 'You are not authorized to view this team member.');
        }

        // Get recent time entries for this user in managed projects
        $recentTimeEntries = $user->timeEntries()
            ->whereIn('project_id', $managedProjects->pluck('id'))
            ->with(['project'])
            ->orderBy('date', 'desc')
            ->take(10)
            ->get();

        // Get recent leave requests
        $recentLeaveRequests = $user->leaveRequests()
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        return Inertia::render('HR/ProjectManager/Team/Show', [
            'teamMember' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'employee_id' => $user->employee_id,
                'job_title' => $user->job_title,
                'department' => $user->department,
                'phone' => $user->phone,
                'hire_date' => $user->hire_date,
            ],
            'managedProjects' => $managedProjects->map(function ($project) {
                return [
                    'id' => $project->id,
                    'name' => $project->name,
                    'description' => $project->description,
                ];
            }),
            'recentTimeEntries' => $recentTimeEntries,
            'recentLeaveRequests' => $recentLeaveRequests,
        ]);
    }

    public function addMember(Request $request)
    {
        $user = Auth::user();

        $request->validate([
            'project_id' => 'required|integer|exists:projects,id',
            'user_id' => 'required|integer|exists:users,id',
            'role' => 'nullable|string|max:50',
        ]);

        $project = Project::findOrFail($request->project_id);

        // Verify that the current user is the project manager for this project
        if ($project->project_manager_id !== $user->id) {
            abort(403, 'You are not authorized to add members to this project.');
        }

        // Check if user is already a member of this project
        if ($project->users()->where('user_id', $request->user_id)->exists()) {
            return back()->withErrors(['error' => 'This user is already a member of the selected project.']);
        }

        // Add user to project
        $project->users()->attach($request->user_id, [
            'role' => $request->role ?? 'member',
            'assigned_by' => $user->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Team member added to project successfully.');
    }

    public function removeMember(Request $request)
    {
        $user = Auth::user();

        $request->validate([
            'project_id' => 'required|integer|exists:projects,id',
            'user_id' => 'required|integer|exists:users,id',
        ]);

        $project = Project::findOrFail($request->project_id);

        // Verify that the current user is the project manager for this project
        if ($project->project_manager_id !== $user->id) {
            abort(403, 'You are not authorized to remove members from this project.');
        }

        // Remove user from project
        $project->users()->detach($request->user_id);

        return back()->with('success', 'Team member removed from project successfully.');
    }
}
