<?php

namespace App\Http\Controllers\HR\ProjectManager;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LeaveRequestController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        // Get projects where the user is the project manager
        $managedProjects = Project::where('project_manager_id', $user->id)->get();

        if ($managedProjects->isEmpty()) {
            return Inertia::render('HR/ProjectManager/LeaveRequests/Index', [
                'leaveRequests' => [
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
                'users' => [],
                'filters' => $request->only(['search', 'status', 'user_id', 'type']),
            ]);
        }

        // Get user IDs from all managed projects (excluding project manager)
        $teamMemberIds = collect();
        foreach ($managedProjects as $project) {
            foreach ($project->users as $member) {
                // Exclude the project manager from team members
                if ($member->id !== $user->id && !$teamMemberIds->contains($member->id)) {
                    $teamMemberIds->push($member->id);
                }
            }
        }

        $query = LeaveRequest::whereIn('user_id', $teamMemberIds)
            ->with(['user']);

        // Apply filters
        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->whereHas('user', function ($userQuery) use ($search) {
                    $userQuery->where('name', 'like', "%{$search}%");
                });
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->get('status'));
        }

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->get('user_id'));
        }

        if ($request->filled('type')) {
            $query->where('type', $request->get('type'));
        }

        $leaveRequests = $query->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        // Get all team members for filter dropdown (excluding project manager)
        $teamMembers = collect();
        foreach ($managedProjects as $project) {
            foreach ($project->users as $member) {
                // Exclude the project manager from the user filter list
                if ($member->id !== $user->id && !$teamMembers->contains('id', $member->id)) {
                    $teamMembers->push([
                        'id' => $member->id,
                        'name' => $member->name,
                    ]);
                }
            }
        }

        return Inertia::render('HR/ProjectManager/LeaveRequests/Index', [
            'leaveRequests' => $leaveRequests,
            'users' => $teamMembers->sortBy('name')->values(),
            'filters' => $request->only(['search', 'status', 'user_id', 'type']),
        ]);
    }

    public function approve(LeaveRequest $leaveRequest)
    {
        $user = Auth::user();

        // Verify that the current user is a project manager for this team member
        $isAuthorized = Project::where('project_manager_id', $user->id)
            ->whereHas('users', function ($query) use ($leaveRequest) {
                $query->where('users.id', $leaveRequest->user_id);
            })
            ->exists();

        if (!$isAuthorized) {
            abort(403, 'You are not authorized to approve this leave request.');
        }

        $leaveRequest->update([
            'status' => 'approved',
            'approved_by' => $user->id,
            'approved_at' => now(),
        ]);

        return back()->with('success', 'Leave request approved successfully.');
    }

    public function reject(LeaveRequest $leaveRequest, Request $request)
    {
        $user = Auth::user();

        // Verify that the current user is a project manager for this team member
        $isAuthorized = Project::where('project_manager_id', $user->id)
            ->whereHas('users', function ($query) use ($leaveRequest) {
                $query->where('users.id', $leaveRequest->user_id);
            })
            ->exists();

        if (!$isAuthorized) {
            abort(403, 'You are not authorized to reject this leave request.');
        }

        $request->validate([
            'rejection_reason' => 'nullable|string|max:500',
        ]);

        $leaveRequest->update([
            'status' => 'rejected',
            'approved_by' => $user->id,
            'approved_at' => now(),
            'rejection_reason' => $request->get('rejection_reason'),
        ]);

        return back()->with('success', 'Leave request rejected successfully.');
    }

    public function show(LeaveRequest $leaveRequest)
    {
        $user = Auth::user();

        // Verify that the current user is a project manager for this team member
        $isAuthorized = Project::where('project_manager_id', $user->id)
            ->whereHas('users', function ($query) use ($leaveRequest) {
                $query->where('users.id', $leaveRequest->user_id);
            })
            ->exists();

        if (!$isAuthorized) {
            abort(403, 'You are not authorized to view this leave request.');
        }

        $leaveRequest->load(['user', 'approvedBy']);

        return Inertia::render('HR/ProjectManager/LeaveRequests/Show', [
            'leaveRequest' => $leaveRequest,
        ]);
    }
}
