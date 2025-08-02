<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProjectController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        $projects = $organization->projects()
            ->with('creator')
            ->withCount('timeEntries')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($project) {
                return [
                    'id' => $project->id,
                    'name' => $project->name,
                    'description' => $project->description,
                    'status' => $project->status,
                    'priority' => $project->priority,
                    'start_date' => $project->start_date,
                    'end_date' => $project->end_date,
                    'budget' => $project->budget,
                    'client' => $project->client,
                    'color' => $project->color,
                    'creator' => $project->creator->name,
                    'time_entries_count' => $project->time_entries_count,
                    'total_hours' => $project->total_hours,
                    'billable_hours' => $project->billable_hours,
                    'is_active' => $project->isActive(),
                    'is_overdue' => $project->isOverdue(),
                    'created_at' => $project->created_at,
                ];
            });

        return Inertia::render('HR/Projects/Index', [
            'projects' => $projects,
            'organization' => $organization,
            'stats' => [
                'total' => $projects->count(),
                'active' => $projects->where('status', 'active')->count(),
                'completed' => $projects->where('status', 'completed')->count(),
                'overdue' => $projects->where('is_overdue', true)->count(),
            ],
        ]);
    }

    public function create(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        // Only organization admins can create projects
        if (!$user->isAdminOf($organization)) {
            abort(403, 'Only organization administrators can create projects.');
        }

        return Inertia::render('HR/Projects/Create', [
            'organization' => $organization,
            'organizationUsers' => $organization->users()
                ->select('users.id', 'users.name', 'users.email')
                ->get(),
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || !$user->isAdminOf($organization)) {
            abort(403, 'Only organization administrators can create projects.');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'status' => 'required|in:active,completed,on_hold,cancelled',
            'priority' => 'required|in:low,medium,high,critical',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'budget' => 'nullable|numeric|min:0',
            'client' => 'nullable|string|max:255',
            'color' => 'required|string|regex:/^#[0-9A-Fa-f]{6}$/',
            'project_manager_id' => 'nullable|exists:users,id',
        ]);

        // Validate that the project manager belongs to the organization
        if (isset($validated['project_manager_id'])) {
            $pmExists = $organization->users()
                ->where('user_id', $validated['project_manager_id'])
                ->exists();

            if (!$pmExists) {
                return back()->withErrors(['project_manager_id' => 'Project manager must be a member of the organization.']);
            }
        }

        $project = $organization->projects()->create([
            ...$validated,
            'created_by' => $user->id,
            // If no project manager is set, default to the creator (HR)
            'project_manager_id' => $validated['project_manager_id'] ?? $user->id,
        ]);

        return redirect()->route('hr.projects.show', $project)
            ->with('success', 'Project created successfully.');
    }

    public function show(Request $request, Project $project)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $project->organization_id !== $organization->id) {
            abort(404);
        }

        $project->load([
            'creator',
            'projectManager',
            'timeEntries' => function ($query) {
                $query->with('user')->orderBy('date', 'desc')->limit(20);
            }
        ]);

        return Inertia::render('HR/Projects/Show', [
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'description' => $project->description,
                'status' => $project->status,
                'priority' => $project->priority,
                'start_date' => $project->start_date,
                'end_date' => $project->end_date,
                'budget' => $project->budget,
                'client' => $project->client,
                'color' => $project->color,
                'creator' => $project->creator->name,
                'project_manager' => $project->projectManager ? [
                    'id' => $project->projectManager->id,
                    'name' => $project->projectManager->name,
                    'email' => $project->projectManager->email,
                ] : null,
                'total_hours' => $project->total_hours,
                'billable_hours' => $project->billable_hours,
                'is_active' => $project->isActive(),
                'is_overdue' => $project->isOverdue(),
                'created_at' => $project->created_at,
                'time_entries' => $project->timeEntries->map(function ($entry) {
                    return [
                        'id' => $entry->id,
                        'user' => $entry->user->name,
                        'description' => $entry->description,
                        'date' => $entry->date,
                        'start_time' => $entry->start_time->format('H:i'),
                        'end_time' => $entry->end_time->format('H:i'),
                        'duration_minutes' => $entry->duration_minutes,
                        'is_billable' => $entry->is_billable,
                    ];
                }),
            ],
            'organization' => $organization,
            'canEdit' => $user->isAdminOf($organization),
        ]);
    }

    public function edit(Request $request, Project $project)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $project->organization_id !== $organization->id || !$user->isAdminOf($organization)) {
            abort(403);
        }

        // Get organization users for project manager selection
        $organizationUsers = $organization->users()
            ->select('users.id', 'users.name', 'users.email')
            ->orderBy('users.name')
            ->get();

        return Inertia::render('HR/Projects/Edit', [
            'project' => $project,
            'organization' => $organization,
            'organizationUsers' => $organizationUsers,
        ]);
    }

    public function update(Request $request, Project $project)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $project->organization_id !== $organization->id || !$user->isAdminOf($organization)) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'status' => 'required|in:active,completed,on_hold,cancelled',
            'priority' => 'required|in:low,medium,high,critical',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'budget' => 'nullable|numeric|min:0',
            'client' => 'nullable|string|max:255',
            'color' => 'required|string|regex:/^#[0-9A-Fa-f]{6}$/',
            'project_manager_id' => 'nullable|exists:users,id',
        ]);

        // Validate that the project manager belongs to the organization
        if (isset($validated['project_manager_id'])) {
            $pmExists = $organization->users()
                ->where('user_id', $validated['project_manager_id'])
                ->exists();

            if (!$pmExists) {
                return back()->withErrors(['project_manager_id' => 'Project manager must be a member of the organization.']);
            }
        }

        $project->update($validated);

        return redirect()->route('hr.projects.show', $project)
            ->with('success', 'Project updated successfully.');
    }

    public function destroy(Request $request, Project $project)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $project->organization_id !== $organization->id || !$user->isAdminOf($organization)) {
            abort(403);
        }

        $project->delete();

        return redirect()->route('hr.projects.index')
            ->with('success', 'Project deleted successfully.');
    }

    public function members(Request $request, Project $project)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $project->organization_id !== $organization->id || !$user->isAdminOf($organization)) {
            abort(403);
        }

        $project->load(['users']);

        // Get users in the organization who are not already assigned to this project
        $assignedUserIds = $project->users->pluck('id')->toArray();
        $availableUsers = $organization->users()
            ->whereNotIn('users.id', $assignedUserIds)
            ->select('users.id', 'users.name', 'users.email', 'users.avatar')
            ->get();

        return Inertia::render('HR/Projects/Members', [
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'description' => $project->description,
                'status' => $project->status,
                'users' => $project->users->map(function ($user) {
                    return [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'avatar' => $user->avatar,
                        'pivot' => [
                            'role' => $user->pivot->role,
                            'assigned_at' => $user->pivot->assigned_at,
                            'assigned_by' => $user->pivot->assigned_by,
                        ],
                    ];
                }),
            ],
            'availableUsers' => $availableUsers,
        ]);
    }

    public function storeMember(Request $request, Project $project)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $project->organization_id !== $organization->id || !$user->isAdminOf($organization)) {
            abort(403);
        }

        $request->validate([
            'user_id' => 'required|exists:users,id',
            'role' => 'required|in:manager,member,viewer',
        ]);

        // Check if user belongs to the organization
        $targetUser = $organization->users()->where('users.id', $request->user_id)->first();
        if (!$targetUser) {
            abort(422, 'User does not belong to this organization.');
        }

        // Check if user is already assigned
        if ($project->users()->where('users.id', $request->user_id)->exists()) {
            abort(422, 'User is already assigned to this project.');
        }

        $project->users()->attach($request->user_id, [
            'role' => $request->role,
            'assigned_at' => now(),
            'assigned_by' => $user->id,
        ]);

        return redirect()->route('hr.projects.members', $project)
            ->with('success', 'Member added successfully.');
    }

    public function destroyMember(Request $request, Project $project, User $member)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $project->organization_id !== $organization->id || !$user->isAdminOf($organization)) {
            abort(403);
        }

        $project->users()->detach($member->id);

        return redirect()->route('hr.projects.members', $project)
            ->with('success', 'Member removed successfully.');
    }
}
