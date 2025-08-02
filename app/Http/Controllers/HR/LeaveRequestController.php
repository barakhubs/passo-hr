<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\LeaveRequest;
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

        $query = $organization->leaveRequests()
            ->with(['user', 'reviewer'])
            ->orderBy('created_at', 'desc');

        // Filter by status if provided
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Filter by user if not admin (show only own requests)
        if (!$user->isAdminOf($organization)) {
            $query->where('user_id', $user->id);
        }

        $leaveRequests = $query->get()->map(function ($leaveRequest) use ($user) {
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
                'user' => $leaveRequest->user,
                'reviewer' => $leaveRequest->reviewer,
                'can_approve' => $leaveRequest->canApprove($user),
            ];
        });

        return Inertia::render('HR/LeaveRequests/Index', [
            'leaveRequests' => $leaveRequests,
            'organization' => $organization,
            'leaveTypes' => LeaveRequest::getLeaveTypes(),
            'canManageLeave' => $user->isAdminOf($organization) || $user->assignedProjects()->where('organization_id', $organization->id)->exists(),
            'filters' => $request->only(['status']),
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

        return Inertia::render('HR/LeaveRequests/Create', [
            'organization' => $organization,
            'leaveTypes' => LeaveRequest::getLeaveTypes(),
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        $validated = $request->validate([
            'type' => 'required|in:' . implode(',', array_keys(LeaveRequest::getLeaveTypes())),
            'start_date' => 'required|date|after_or_equal:today',
            'end_date' => 'required|date|after_or_equal:start_date',
            'reason' => 'nullable|string|max:500',
        ]);

        // Calculate days requested (simple calculation - can be enhanced)
        $startDate = \Carbon\Carbon::parse($validated['start_date']);
        $endDate = \Carbon\Carbon::parse($validated['end_date']);
        $daysRequested = $startDate->diffInDays($endDate) + 1;

        $leaveRequest = LeaveRequest::create([
            'user_id' => $user->id,
            'organization_id' => $organization->id,
            'type' => $validated['type'],
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
            'days_requested' => $daysRequested,
            'reason' => $validated['reason'],
            'status' => 'pending',
        ]);

        return redirect()->route('hr.leave-requests.index')
            ->with('success', 'Leave request submitted successfully.');
    }

    public function show(Request $request, LeaveRequest $leaveRequest)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $leaveRequest->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions - admin can see all, employees can see only their own
        if (!$user->isAdminOf($organization) && $leaveRequest->user_id !== $user->id) {
            abort(403);
        }

        $leaveRequest->load(['user', 'reviewer']);

        return Inertia::render('HR/LeaveRequests/Show', [
            'leaveRequest' => $leaveRequest,
            'organization' => $organization,
            'canReview' => $user->isAdminOf($organization) && $leaveRequest->isPending(),
        ]);
    }

    public function approve(Request $request, LeaveRequest $leaveRequest)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $leaveRequest->organization_id !== $organization->id) {
            abort(404);
        }

        if (!$leaveRequest->canApprove($user)) {
            abort(403, 'You are not authorized to approve this leave request.');
        }

        if (!$leaveRequest->isPending()) {
            return back()->with('error', 'This leave request has already been reviewed.');
        }

        $validated = $request->validate([
            'review_notes' => 'nullable|string|max:500',
        ]);

        $leaveRequest->approve($user, $validated['review_notes'] ?? null);

        return back()->with('success', 'Leave request approved successfully.');
    }

    public function reject(Request $request, LeaveRequest $leaveRequest)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $leaveRequest->organization_id !== $organization->id) {
            abort(404);
        }

        if (!$leaveRequest->canApprove($user)) {
            abort(403, 'You are not authorized to reject this leave request.');
        }

        if (!$leaveRequest->isPending()) {
            return back()->with('error', 'This leave request has already been reviewed.');
        }

        $validated = $request->validate([
            'review_notes' => 'required|string|max:500',
        ]);

        $leaveRequest->reject($user, $validated['review_notes']);

        return back()->with('success', 'Leave request rejected.');
    }

    public function calendar(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        // Get approved leave requests for calendar view
        $leaveRequests = $organization->leaveRequests()
            ->with('user')
            ->approved()
            ->get()
            ->map(function ($request) {
                return [
                    'id' => $request->id,
                    'title' => $request->user->name . ' - ' . ucfirst($request->type),
                    'start' => $request->start_date->toDateString(),
                    'end' => $request->end_date->addDay()->toDateString(), // FullCalendar end date is exclusive
                    'backgroundColor' => $this->getTypeColor($request->type),
                    'user' => $request->user->name,
                    'type' => $request->type,
                ];
            });

        return Inertia::render('HR/LeaveRequests/Calendar', [
            'leaveRequests' => $leaveRequests,
            'organization' => $organization,
        ]);
    }

    private function getTypeColor($type)
    {
        $colors = [
            'vacation' => '#3B82F6', // Blue
            'sick' => '#EF4444',     // Red
            'personal' => '#10B981',  // Green
            'maternity' => '#F59E0B', // Amber
            'paternity' => '#F59E0B', // Amber
            'bereavement' => '#6B7280', // Gray
            'other' => '#8B5CF6',     // Purple
        ];

        return $colors[$type] ?? '#6B7280';
    }
}
