<?php

namespace App\Http\Controllers\ProjectManager;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
use App\Models\Project;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeaveRequestController extends Controller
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

        // Get users who are assigned to the managed projects
        $projectUserIds = collect();
        foreach ($managedProjects as $project) {
            $projectUserIds = $projectUserIds->merge($project->users->pluck('id'));
        }

        // Build the query for leave requests from users in managed projects
        $query = $organization->leaveRequests()
            ->with(['user', 'reviewer'])
            ->whereIn('user_id', $projectUserIds)
            ->orderBy('created_at', 'desc');

        // Apply filters
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('project_id')) {
            // Filter by users in a specific project
            $selectedProject = Project::find($request->project_id);
            if ($selectedProject && $managedProjects->contains($selectedProject)) {
                $selectedProjectUserIds = $selectedProject->users->pluck('id');
                $query->whereIn('user_id', $selectedProjectUserIds);
            }
        }

        $leaveRequests = $query->get()->map(function ($leaveRequest) use ($user, $managedProjects) {
            return [
                'id' => $leaveRequest->id,
                'type' => $leaveRequest->type,
                'start_date' => $leaveRequest->start_date,
                'end_date' => $leaveRequest->end_date,
                'days_requested' => $leaveRequest->days_requested,
                'reason' => $leaveRequest->reason,
                'status' => $leaveRequest->status,
                'reviewed_by' => $leaveRequest->reviewed_by,
                'reviewed_at' => $leaveRequest->reviewed_at,
                'review_notes' => $leaveRequest->review_notes,
                'created_at' => $leaveRequest->created_at,
                'user' => [
                    'id' => $leaveRequest->user->id,
                    'name' => $leaveRequest->user->name,
                    'email' => $leaveRequest->user->email,
                    'department' => $leaveRequest->user->department,
                ],
                'reviewer' => $leaveRequest->reviewer ? [
                    'id' => $leaveRequest->reviewer->id,
                    'name' => $leaveRequest->reviewer->name,
                ] : null,
                'can_approve' => $this->canApproveLeaveRequest($leaveRequest, $user, $managedProjects),
            ];
        });

        // Get all users in managed projects for filtering
        $projectUsers = collect();
        foreach ($managedProjects as $project) {
            $projectUsers = $projectUsers->merge($project->users);
        }
        $projectUsers = $projectUsers->unique('id')->values();

        return Inertia::render('ProjectManager/LeaveRequests/Index', [
            'leaveRequests' => $leaveRequests,
            'managedProjects' => $managedProjects->map(function ($project) {
                return [
                    'id' => $project->id,
                    'name' => $project->name,
                    'color' => $project->color,
                ];
            }),
            'projectUsers' => $projectUsers->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ];
            }),
            'organization' => $organization,
            'leaveTypes' => LeaveRequest::getLeaveTypes(),
            'filters' => $request->only(['status', 'project_id']),
            'canManageLeave' => true,
        ]);
    }

    public function approve(Request $request, LeaveRequest $leaveRequest)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        // Check if user can approve this leave request
        if (!$this->canApproveLeaveRequest($leaveRequest, $user)) {
            abort(403, 'You are not authorized to approve this leave request.');
        }

        if ($leaveRequest->organization_id !== $organization->id) {
            abort(404);
        }

        if (!$leaveRequest->isPending()) {
            return back()->with('error', 'This leave request has already been reviewed.');
        }

        $validated = $request->validate([
            'review_notes' => 'nullable|string|max:500',
        ]);

        $leaveRequest->approve($user, $validated['review_notes']);

        return back()->with('success', 'Leave request approved successfully.');
    }

    public function reject(Request $request, LeaveRequest $leaveRequest)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        // Check if user can reject this leave request
        if (!$this->canApproveLeaveRequest($leaveRequest, $user)) {
            abort(403, 'You are not authorized to reject this leave request.');
        }

        if ($leaveRequest->organization_id !== $organization->id) {
            abort(404);
        }

        if (!$leaveRequest->isPending()) {
            return back()->with('error', 'This leave request has already been reviewed.');
        }

        $validated = $request->validate([
            'review_notes' => 'required|string|max:500',
        ]);

        $leaveRequest->reject($user, $validated['review_notes']);

        return back()->with('success', 'Leave request rejected successfully.');
    }

    /**
     * Check if the user can approve a leave request.
     * Project managers can only approve leave requests from users in their projects.
     */
    private function canApproveLeaveRequest(LeaveRequest $leaveRequest, $user, $managedProjects = null)
    {
        $organization = $user->currentOrganization();

        // HR admins can approve all leave requests
        if ($user->isAdminOf($organization)) {
            return true;
        }

        // Get managed projects if not provided
        if ($managedProjects === null) {
            $managedProjects = $user->assignedProjects()->where('organization_id', $organization->id)->get();
        }

        if ($managedProjects->isEmpty()) {
            return false;
        }

        // Check if the leave request user is in any of the managed projects
        foreach ($managedProjects as $project) {
            if ($project->users->contains('id', $leaveRequest->user_id)) {
                return true;
            }
        }

        return false;
    }
}
