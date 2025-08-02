<?php

namespace App\Http\Controllers\HR\ProjectManager;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\TimeEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TimeEntryController extends Controller
{
    /**
     * Check if the current user is authorized to manage this time entry
     * @phpstan-ignore-next-line
     */
    private function isAuthorizedToManage(TimeEntry $timeEntry): bool
    {
        $user = Auth::user();

        // @phpstan-ignore-next-line
        if (!$user || !$timeEntry->project || !$timeEntry->project->project_manager_id) {
            return false;
        }

        // Use string comparison to avoid type issues
        // @phpstan-ignore-next-line
        return (string) $timeEntry->project->project_manager_id === (string) $user->id;
    }

    public function index(Request $request)
    {
        $user = Auth::user();

        // Get projects where the user is the project manager
        $managedProjects = Project::where('project_manager_id', $user->id)->get();

        if ($managedProjects->isEmpty()) {
            return Inertia::render('HR/ProjectManager/TimeEntries/Index', [
                'timeEntries' => [
                    'data' => [],
                    'links' => [],
                    'meta' => [
                        'current_page' => 1,
                        'from' => null,
                        'last_page' => 1,
                        'path' => $request->url(),
                        'per_page' => 20,
                        'to' => null,
                        'total' => 0,
                    ],
                ],
                'projects' => [],
                'users' => [],
                'filters' => $request->only(['search', 'project_id', 'status', 'user_id']),
            ]);
        }

        $query = TimeEntry::whereIn('project_id', $managedProjects->pluck('id'))
            ->where('user_id', '!=', $user->id) // Exclude project manager's own entries
            ->with(['user', 'project']);

        // Apply filters
        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('project_id')) {
            $query->where('project_id', $request->get('project_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->get('status'));
        }

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->get('user_id'));
        }

        $timeEntries = $query->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        // Get all users from managed projects for filter dropdown (excluding project manager)
        $projectUsers = collect();
        foreach ($managedProjects as $project) {
            foreach ($project->users as $projectUser) {
                // Exclude the project manager from the user list
                if ($projectUser->id !== $user->id && !$projectUsers->contains('id', $projectUser->id)) {
                    $projectUsers->push([
                        'id' => $projectUser->id,
                        'name' => $projectUser->name,
                    ]);
                }
            }
        }

        return Inertia::render('HR/ProjectManager/TimeEntries/Index', [
            'timeEntries' => $timeEntries,
            'projects' => $managedProjects->map(function ($project) {
                return [
                    'id' => $project->id,
                    'name' => $project->name,
                ];
            }),
            'users' => $projectUsers->sortBy('name')->values(),
            'filters' => $request->only(['search', 'project_id', 'status', 'user_id']),
        ]);
    }

    public function approve(TimeEntry $timeEntry)
    {
        if (!$this->isAuthorizedToManage($timeEntry)) {
            abort(403, 'You are not authorized to approve this time entry.');
        }

        $user = Auth::user();
        $timeEntry->update([
            'status' => 'approved',
            'approved_by' => $user->id,
            'approved_at' => now(),
        ]);

        return back()->with('success', 'Time entry approved successfully.');
    }

    public function reject(TimeEntry $timeEntry, Request $request)
    {
        if (!$this->isAuthorizedToManage($timeEntry)) {
            abort(403, 'You are not authorized to reject this time entry.');
        }

        $request->validate([
            'rejection_reason' => 'nullable|string|max:500',
        ]);

        $user = Auth::user();
        $timeEntry->update([
            'status' => 'rejected',
            'approved_by' => $user->id,
            'approved_at' => now(),
            'rejection_reason' => $request->get('rejection_reason'),
        ]);

        return back()->with('success', 'Time entry rejected successfully.');
    }

    public function show(TimeEntry $timeEntry)
    {
        if (!$this->isAuthorizedToManage($timeEntry)) {
            abort(403, 'You are not authorized to view this time entry.');
        }

        $timeEntry->load(['user', 'project', 'approvedBy']);

        return Inertia::render('HR/ProjectManager/TimeEntries/Show', [
            'timeEntry' => $timeEntry,
        ]);
    }
}
