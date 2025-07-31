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
            ->with('user')
            ->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc');

        // Filter by user if not admin (show only own entries)
        if (!$user->isAdminOf($organization)) {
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
        if ($request->has('project') && $request->project) {
            $query->where('project', $request->project);
        }

        $timeEntries = $query->get();

        // Get unique projects for filter
        $projects = $organization->timeEntries()
            ->whereNotNull('project')
            ->distinct()
            ->pluck('project');

        // Get running entry for current user
        $runningEntry = $organization->timeEntries()
            ->where('user_id', $user->id)
            ->running()
            ->first();

        return Inertia::render('HR/TimeEntries/Index', [
            'timeEntries' => $timeEntries,
            'organization' => $organization,
            'projects' => $projects,
            'activeTimeEntry' => $runningEntry,
            'canManageTime' => $user->isAdminOf($organization),
            'filters' => $request->only(['start_date', 'end_date', 'project']),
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

        // Get unique projects for dropdown
        $projects = $organization->timeEntries()
            ->whereNotNull('project')
            ->distinct()
            ->pluck('project');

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
            'task_title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'project' => 'nullable|string|max:100',
            'date' => 'required|date',
            'start_time' => 'required',
            'end_time' => 'nullable',
            'is_billable' => 'boolean',
            'hourly_rate' => 'nullable|numeric|min:0',
        ]);

        // Calculate duration if both start and end times are provided
        $durationMinutes = null;
        if ($validated['end_time']) {
            $start = \Carbon\Carbon::parse($validated['date'] . ' ' . $validated['start_time']);
            $end = \Carbon\Carbon::parse($validated['date'] . ' ' . $validated['end_time']);
            $durationMinutes = $start->diffInMinutes($end);

            if ($durationMinutes < 0) {
                return back()->withErrors(['end_time' => 'End time must be after start time.']);
            }
        }

        $timeEntry = TimeEntry::create([
            'user_id' => $user->id,
            'organization_id' => $organization->id,
            'task_title' => $validated['task_title'],
            'description' => $validated['description'],
            'project' => $validated['project'],
            'date' => $validated['date'],
            'start_time' => \Carbon\Carbon::parse($validated['date'] . ' ' . $validated['start_time']),
            'end_time' => $validated['end_time'] ? \Carbon\Carbon::parse($validated['date'] . ' ' . $validated['end_time']) : null,
            'duration_minutes' => $durationMinutes,
            'is_billable' => $validated['is_billable'] ?? false,
            'hourly_rate' => $validated['hourly_rate'],
            'status' => $validated['end_time'] ? 'stopped' : 'running',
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
            'canEdit' => $timeEntry->user_id === $user->id || $user->isAdminOf($organization),
        ]);
    }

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

    public function update(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions
        if ($timeEntry->user_id !== $user->id && !$user->isAdminOf($organization)) {
            abort(403);
        }

        $validated = $request->validate([
            'task_title' => 'sometimes|string|max:255',
            'description' => 'nullable|string|max:1000',
            'project' => 'nullable|string|max:100',
            'date' => 'sometimes|date',
            'start_time' => 'sometimes',
            'end_time' => 'nullable',
            'is_billable' => 'boolean',
            'hourly_rate' => 'nullable|numeric|min:0',
        ]);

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

    public function destroy(Request $request, TimeEntry $timeEntry)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $timeEntry->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions
        if ($timeEntry->user_id !== $user->id && !$user->isAdminOf($organization)) {
            abort(403);
        }

        $timeEntry->delete();

        return redirect()->route('hr.time-entries.index')
            ->with('success', 'Time entry deleted successfully.');
    }
}
