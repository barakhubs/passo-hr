<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        // Get HR statistics
        $stats = $organization->getHrStats();

        // Get recent data for dashboard
        $recentLeaveRequests = $organization->leaveRequests()
            ->with(['user', 'reviewer'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        $upcomingBirthdays = $organization->getUpcomingBirthdays()->take(5);
        $upcomingAnniversaries = $organization->getUpcomingAnniversaries()->take(5);

        // Get documents expiring soon
        $expiringDocuments = $organization->employeeDocuments()
            ->with('user')
            ->expiringSoon()
            ->orderBy('expiry_date', 'asc')
            ->limit(5)
            ->get();

        // Recent time entries
        $recentTimeEntries = $organization->timeEntries()
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return Inertia::render('HR/Dashboard', [
            'organization' => $organization,
            'stats' => $stats,
            'recentLeaveRequests' => $recentLeaveRequests,
            'upcomingBirthdays' => $upcomingBirthdays->values(),
            'upcomingAnniversaries' => $upcomingAnniversaries->values(),
            'expiringDocuments' => $expiringDocuments,
            'recentTimeEntries' => $recentTimeEntries,
        ]);
    }
}
