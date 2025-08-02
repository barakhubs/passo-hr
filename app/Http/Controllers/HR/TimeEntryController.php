<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\TimeEntry;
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

        $query = $organization->timeEntries()
            ->with(['user', 'project'])
            ->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc');

        // Filter by user role
        if ($user->isAdminOf($organization)) {
            // HR/Admin can see all entries
            // No additional filtering needed
        } else {
            // All other users (including project managers) can only see their own entries in "My Time Tracking"
            // Project managers have a separate "Team Time Entries" section for supervising team entries
            $query->where('user_id', $user->id);
        }

        // Date range filter
        if ($request->has('start_date') && $request->start_date) {
            $query->where('date', '>=', $request->start_date);
        }
        if ($request->has('end_date') && $request->end_date) {
            $query->where('date', '<=', $request->end_date);
        }

        // Project filter
        if ($request->has('project_id') && $request->project_id) {
            $query->where('project_id', $request->project_id);
        }

        // Status filter
        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        $timeEntries = $query->get();

        // Append calculated attributes and permissions
        $timeEntries->each(function ($entry) use ($user) {
            $entry->append(['duration_hours', 'formatted_duration']);
            $entry->can_edit = $entry->canEdit($user);
            $entry->can_delete = $entry->canDelete($user);
            $entry->can_change_status = $entry->canChangeStatus($user);
            $entry->can_approve = $entry->canApprove($user);
        });

        // Get active projects for filter dropdown
        $projects = $organization->projects()
            ->active()
            ->orderBy('name')
            ->get(['id', 'name', 'color']);

        // Get running entry for current user
        $runningEntry = $organization->timeEntries()
            ->where('user_id', $user->id)
            ->running()
            ->first();

        // Append calculated attributes to running entry if it exists
        if ($runningEntry) {
            $runningEntry->append(['duration_hours', 'formatted_duration']);
        }

        return Inertia::render('HR/TimeEntries/Index', [
            'timeEntries' => $timeEntries,
            'organization' => $organization,
            'projects' => $projects,
            'activeTimeEntry' => $runningEntry,
            'canManageTime' => $user->isAdminOf($organization) || $user->isProjectManagerOf($organization),
            'isAdmin' => $user->isAdminOf($organization),
            'isProjectManager' => $user->isProjectManagerOf($organization),
            'statuses' => \App\Models\TimeEntry::getStatuses(),
            'filters' => $request->only(['start_date', 'end_date', 'project_id', 'status']),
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

        // Get projects where the user is assigned as a member
        $projects = $user->projects()
            ->where('projects.organization_id', $organization->id)
            ->where('projects.status', 'active')
            ->orderBy('projects.name')
            ->get(['projects.id', 'projects.name', 'projects.color']);

        return Inertia::render('HR/TimeEntries/Create', [
            'organization' => $organization,
            'projects' => $projects,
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
            'description' => 'nullable|string|max:1000',
            'project_id' => 'nullable|exists:projects,id',
            'date' => 'required|date',
            'start_time' => 'required',
            'end_time' => 'required',
            'is_billable' => 'boolean',
        ]);

        // Calculate duration
        $start = \Carbon\Carbon::parse($validated['date'] . ' ' . $validated['start_time']);
        $end = \Carbon\Carbon::parse($validated['date'] . ' ' . $validated['end_time']);
        $durationMinutes = $start->diffInMinutes($end);

        if ($durationMinutes <= 0) {
            return back()->withErrors(['end_time' => 'End time must be after start time.']);
        }

        $timeEntry = TimeEntry::create([
            'user_id' => $user->id,
            'organization_id' => $organization->id,
            'project_id' => $validated['project_id'] ?: null,
            'task_title' => $validated['description'] ?: 'Time Entry', // Use description as task title or default
            'description' => $validated['description'],
            'date' => $validated['date'],
            'start_time' => $start,
            'end_time' => $end,
            'duration_minutes' => $durationMinutes,
            'is_billable' => $validated['is_billable'] ?? false,
            'status' => \App\Models\TimeEntry::STATUS_STOPPED,
        ]);

        return redirect()->route('hr.time-entries.index')
            ->with('success', 'Time entry created successfully.');
    }

    public function show(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions
        if (!$user->isAdminOf($organization) && $timeEntry->user_id !== $user->id) {
            abort(403);
        }

        $timeEntry->load('user');

        return Inertia::render('HR/TimeEntries/Show', [
            'timeEntry' => $timeEntry,
            'organization' => $organization,
            'canEdit' => $timeEntry->canEdit($user),
            'canDelete' => $timeEntry->canDelete($user),
            'canChangeStatus' => $timeEntry->canChangeStatus($user),
            'statuses' => \App\Models\TimeEntry::getStatuses(),
        ]);
    }

    // Timer functionality disabled as per requirement
    /*
    public function start(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization) {
            return response()->json(['error' => 'No organization selected'], 400);
        }

        $validated = $request->validate([
            'task_title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'project' => 'nullable|string|max:100',
        ]);

        // Stop any currently running entries for this user
        $organization->timeEntries()
            ->where('user_id', $user->id)
            ->running()
            ->each(function ($entry) {
                $entry->stop();
            });

        $timeEntry = TimeEntry::create([
            'user_id' => $user->id,
            'organization_id' => $organization->id,
            'task_title' => $validated['task_title'],
            'description' => $validated['description'],
            'project' => $validated['project'],
            'date' => now()->toDateString(),
            'start_time' => now(),
            'status' => 'running',
        ]);

        return response()->json([
            'success' => true,
            'timeEntry' => $timeEntry->load('user'),
            'message' => 'Timer started successfully.',
        ]);
    }

    public function stop(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $timeEntry->organization_id !== $organization->id) {
            return response()->json(['error' => 'Time entry not found'], 404);
        }

        if ($timeEntry->user_id !== $user->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        if (!$timeEntry->isRunning()) {
            return response()->json(['error' => 'Time entry is not running'], 400);
        }

        $timeEntry->stop();

        return response()->json([
            'success' => true,
            'timeEntry' => $timeEntry->fresh(),
            'message' => 'Timer stopped successfully.',
        ]);
    }
    */

    public function edit(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions - use the model's permission method
        if (!$timeEntry->canEdit($user)) {
            abort(403, 'Unauthorized to edit this time entry');
        }

        // Get projects where the user is assigned as a member
        $projects = $user->projects()
            ->where('projects.organization_id', $organization->id)
            ->where('projects.status', 'active')
            ->orderBy('projects.name')
            ->get(['projects.id', 'projects.name', 'projects.color']);

        return Inertia::render('HR/TimeEntries/Edit', [
            'timeEntry' => $timeEntry->load(['user', 'project']),
            'organization' => $organization,
            'projects' => $projects,
        ]);
    }

    public function update(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions - use the model's permission method
        if (!$timeEntry->canEdit($user)) {
            abort(403, 'Unauthorized to edit this time entry');
        }

        $validated = $request->validate([
            'task_title' => 'sometimes|string|max:255',
            'description' => 'nullable|string|max:1000',
            'project' => 'nullable|string|max:100',
            'project_id' => 'nullable|exists:projects,id',
            'date' => 'sometimes|date',
            'start_time' => 'sometimes',
            'end_time' => 'nullable',
            'is_billable' => 'boolean',
            'hourly_rate' => 'nullable|numeric|min:0',
            'status' => 'sometimes|string|in:' . implode(',', array_keys(\App\Models\TimeEntry::getStatuses())),
        ]);

        // Check if user is trying to set status to approved (only HR/PM can do this)
        if (
            isset($validated['status']) &&
            $validated['status'] === \App\Models\TimeEntry::STATUS_APPROVED &&
            !$timeEntry->canApprove($user)
        ) {
            return back()->withErrors(['status' => 'Only HR or Project Managers can approve time entries.']);
        }

        // Recalculate duration if times are updated
        if (isset($validated['start_time']) || isset($validated['end_time'])) {
            $date = $validated['date'] ?? $timeEntry->date;
            $startTime = $validated['start_time'] ?? $timeEntry->start_time->format('H:i');
            $endTime = $validated['end_time'] ?? ($timeEntry->end_time ? $timeEntry->end_time->format('H:i') : null);

            if ($endTime) {
                $start = \Carbon\Carbon::parse($date . ' ' . $startTime);
                $end = \Carbon\Carbon::parse($date . ' ' . $endTime);
                $durationMinutes = $start->diffInMinutes($end);

                if ($durationMinutes < 0) {
                    return back()->withErrors(['end_time' => 'End time must be after start time.']);
                }

                $validated['start_time'] = $start;
                $validated['end_time'] = $end;
                $validated['duration_minutes'] = $durationMinutes;
                $validated['status'] = 'stopped';
            }
        }

        $timeEntry->update($validated);

        return back()->with('success', 'Time entry updated successfully.');
    }

    public function updateStatus(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        if (!$timeEntry->canChangeStatus($user)) {
            abort(403, 'Unauthorized to change status');
        }

        $validated = $request->validate([
            'status' => 'required|string|in:' . implode(',', array_keys(\App\Models\TimeEntry::getStatuses())),
        ]);

        // Regular employees cannot set status to approved
        if (!$timeEntry->canApprove($user) && $validated['status'] === \App\Models\TimeEntry::STATUS_APPROVED) {
            return back()->withErrors(['status' => 'Only HR or Project Managers can approve time entries']);
        }

        $timeEntry->update([
            'status' => $validated['status'],
        ]);

        return back()->with('success', 'Status updated successfully.');
    }

    public function destroy(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions - use the model's permission method
        if (!$timeEntry->canDelete($user)) {
            abort(403, 'Unauthorized to delete this time entry');
        }

        $timeEntry->delete();

        return redirect()->route('hr.time-entries.index')
            ->with('success', 'Time entry deleted successfully.');
    }
}
