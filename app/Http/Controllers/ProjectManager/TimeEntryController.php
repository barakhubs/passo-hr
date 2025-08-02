<?php

namespace App\Http\Controllers\ProjectManager;

use App\Http\Controllers\Controller;
use App\Models\TimeEntry;
use App\Models\Project;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TimeEntryController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        // Get projects where the user is the project manager
        $managedProjects = $user->assignedProjects()->where('organization_id', $organization->id)->get();

        if ($managedProjects->isEmpty()) {
            return redirect()->route('hr.dashboard')
                ->with('error', 'You are not assigned as a project manager to any projects.');
        }

        $projectIds = $managedProjects->pluck('id');

        // Build the query for time entries in managed projects
        $query = TimeEntry::with(['user', 'project'])
            ->whereHas('project', function ($query) use ($projectIds) {
                $query->whereIn('id', $projectIds);
            })
            ->where('organization_id', $organization->id)
            ->orderBy('created_at', 'desc');

        // Apply filters
        if ($request->filled('project_id')) {
            $query->whereHas('project', function ($q) use ($request) {
                $q->where('id', $request->project_id);
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        $timeEntries = $query->get()->map(function ($entry) use ($user) {
            return [
                'id' => $entry->id,
                'description' => $entry->description,
                'start_time' => $entry->start_time,
                'end_time' => $entry->end_time,
                'duration_minutes' => $entry->duration_minutes,
                'duration_hours' => $entry->duration_hours,
                'hours' => $entry->hours,
                'date' => $entry->date,
                'project' => $entry->project ? [
                    'id' => $entry->project->id,
                    'name' => $entry->project->name,
                    'color' => $entry->project->color,
                ] : null,
                'status' => $entry->status,
                'is_billable' => $entry->is_billable,
                'created_at' => $entry->created_at,
                'user' => [
                    'id' => $entry->user->id,
                    'name' => $entry->user->name,
                    'email' => $entry->user->email,
                    'department' => $entry->user->department,
                ],
                'can_edit' => $entry->canEdit($user),
                'can_delete' => $entry->canDelete($user),
                'can_change_status' => $entry->canChangeStatus($user),
                'can_approve' => $entry->canApprove($user),
            ];
        });

        // Get all users who have time entries in managed projects for filtering
        $projectUsers = $organization->users()
            ->whereHas('timeEntries', function ($query) use ($projectIds) {
                $query->whereHas('project', function ($q) use ($projectIds) {
                    $q->whereIn('id', $projectIds);
                });
            })
            ->get(['id', 'name', 'email']);

        return Inertia::render('ProjectManager/TimeEntries/Index', [
            'timeEntries' => $timeEntries,
            'managedProjects' => $managedProjects->map(function ($project) {
                return [
                    'id' => $project->id,
                    'name' => $project->name,
                    'color' => $project->color,
                ];
            }),
            'projectUsers' => $projectUsers,
            'organization' => $organization,
            'statuses' => [
                'pending' => 'Pending',
                'approved' => 'Approved',
                'rejected' => 'Rejected',
                'submitted' => 'Submitted',
            ],
            'filters' => $request->only(['project_id', 'status', 'user_id']),
            'canManageTime' => true,
        ]);
    }

    public function updateStatus(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        // Load the project relationship
        $timeEntry->load('project');
        $project = $timeEntry->getRelation('project');

        // Check if user is project manager of this time entry's project
        if (!$project || !$user->canManageProject($project)) {
            abort(403, 'You are not authorized to manage this time entry.');
        }

        if ($timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        $validated = $request->validate([
            'status' => 'required|in:pending,approved,rejected,submitted',
        ]);

        $timeEntry->update([
            'status' => $validated['status'],
            'reviewed_by' => $user->id,
            'reviewed_at' => now(),
        ]);

        return back()->with('success', 'Time entry status updated successfully.');
    }

    public function approve(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        // Load the project relationship
        $timeEntry->load('project');
        $project = $timeEntry->getRelation('project');

        // Check if user is project manager of this time entry's project
        if (!$project || !$user->canManageProject($project)) {
            abort(403, 'You are not authorized to approve this time entry.');
        }

        if ($timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        $timeEntry->update([
            'status' => 'approved',
            'reviewed_by' => $user->id,
            'reviewed_at' => now(),
        ]);

        return back()->with('success', 'Time entry approved successfully.');
    }

    public function reject(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        // Load the project relationship
        $timeEntry->load('project');
        $project = $timeEntry->getRelation('project');

        // Check if user is project manager of this time entry's project
        if (!$project || !$user->canManageProject($project)) {
            abort(403, 'You are not authorized to reject this time entry.');
        }

        if ($timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        $timeEntry->update([
            'status' => 'rejected',
            'reviewed_by' => $user->id,
            'reviewed_at' => now(),
            'review_notes' => $validated['reason'] ?? null,
        ]);

        return back()->with('success', 'Time entry rejected successfully.');
    }
}
