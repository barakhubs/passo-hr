<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\SuperAdminController;
use App\Http\Controllers\HR\DashboardController as HRDashboardController;
use App\Http\Controllers\HR\EmployeeController;
use App\Http\Controllers\HR\LeaveRequestController;
use App\Http\Controllers\HR\DocumentController;
use App\Http\Controllers\HR\TimeEntryController;
use App\Http\Controllers\ProjectManager\TimeEntryController as ProjectManagerTimeEntryController;
use App\Http\Controllers\ProjectManager\LeaveRequestController as ProjectManagerLeaveRequestController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

// Public invitation routes
Route::get('/invitations/{token}', [InvitationController::class, 'show'])->name('invitations.show');
Route::post('/invitations/{token}/accept', [InvitationController::class, 'accept'])->name('invitations.accept');

Route::middleware(['auth', 'verified', 'org_admin'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Organization routes (except create)
    Route::get('organizations', [OrganizationController::class, 'index'])->name('organizations.index');
    Route::get('organizations/create', [OrganizationController::class, 'index'])->name('organizations.index');
    Route::get('organizations/{organization}', [OrganizationController::class, 'show'])->name('organizations.show');
    Route::get('organizations/{organization}/edit', [OrganizationController::class, 'edit'])->name('organizations.edit');
    Route::patch('organizations/{organization}', [OrganizationController::class, 'update'])->name('organizations.update');
    Route::delete('organizations/{organization}', [OrganizationController::class, 'destroy'])->name('organizations.destroy');
    Route::post('organizations/{organization}/switch', [OrganizationController::class, 'switch'])->name('organizations.switch');
    Route::delete('organizations/{organization}/users', [OrganizationController::class, 'removeUser'])->name('organizations.users.remove');
    Route::patch('organizations/{organization}/users/role', [OrganizationController::class, 'updateUserRole'])->name('organizations.users.role');

    // Invitation routes
    Route::get('organizations/{organization}/invitations/create', [InvitationController::class, 'create'])->name('invitations.create');
    Route::post('organizations/{organization}/invitations', [InvitationController::class, 'store'])->name('invitations.store');
    Route::post('invitations/{invitation}/resend', [InvitationController::class, 'resend'])->name('invitations.resend');
    Route::delete('invitations/{invitation}', [InvitationController::class, 'destroy'])->name('invitations.destroy');

    // Subscription routes
    Route::get('organizations/{organization}/subscriptions', [SubscriptionController::class, 'index'])->name('subscriptions.index');
    Route::get('organizations/{organization}/subscriptions/create', [SubscriptionController::class, 'create'])->name('subscriptions.create');
    Route::post('organizations/{organization}/subscriptions', [SubscriptionController::class, 'store'])->name('subscriptions.store');
    Route::patch('organizations/{organization}/subscriptions', [SubscriptionController::class, 'update'])->name('subscriptions.update');
    Route::delete('organizations/{organization}/subscriptions', [SubscriptionController::class, 'cancel'])->name('subscriptions.cancel');
    Route::post('organizations/{organization}/subscriptions/resume', [SubscriptionController::class, 'resume'])->name('subscriptions.resume');
    Route::get('organizations/{organization}/billing-portal', [SubscriptionController::class, 'portal'])->name('subscriptions.portal');

    // HR Routes
    Route::prefix('hr')->name('hr.')->group(function () {
        Route::get('dashboard', [HRDashboardController::class, 'index'])->name('dashboard');

        // Employee Directory
        Route::get('employees', [EmployeeController::class, 'index'])->name('employees.index');
        Route::get('employees/{user}', [EmployeeController::class, 'show'])->name('employees.show');
        Route::get('employees/{user}/edit', [EmployeeController::class, 'edit'])->name('employees.edit');
        Route::patch('employees/{user}', [EmployeeController::class, 'update'])->name('employees.update');

        // Leave Requests
        Route::get('leave-requests', [LeaveRequestController::class, 'index'])->name('leave-requests.index');
        Route::get('leave-requests/create', [LeaveRequestController::class, 'create'])->name('leave-requests.create');
        Route::post('leave-requests', [LeaveRequestController::class, 'store'])->name('leave-requests.store');
        Route::get('leave-requests/calendar', [LeaveRequestController::class, 'calendar'])->name('leave-requests.calendar');
        Route::get('leave-requests/{leaveRequest}', [LeaveRequestController::class, 'show'])->name('leave-requests.show');
        Route::post('leave-requests/{leaveRequest}/approve', [LeaveRequestController::class, 'approve'])->name('leave-requests.approve');
        Route::post('leave-requests/{leaveRequest}/reject', [LeaveRequestController::class, 'reject'])->name('leave-requests.reject');

        // Documents
        Route::get('documents', [DocumentController::class, 'index'])->name('documents.index');
        Route::get('documents/create', [DocumentController::class, 'create'])->name('documents.create');
        Route::post('documents', [DocumentController::class, 'store'])->name('documents.store');
        Route::get('documents/{document}', [DocumentController::class, 'show'])->name('documents.show');
        Route::get('documents/{document}/download', [DocumentController::class, 'download'])->name('documents.download');
        Route::get('documents/{document}/edit', [DocumentController::class, 'edit'])->name('documents.edit');
        Route::patch('documents/{document}', [DocumentController::class, 'update'])->name('documents.update');
        Route::delete('documents/{document}', [DocumentController::class, 'destroy'])->name('documents.destroy');

        // Time Tracking
        Route::get('time-entries', [TimeEntryController::class, 'index'])->name('time-entries.index');
        Route::get('time-entries/create', [TimeEntryController::class, 'create'])->name('time-entries.create');
        Route::post('time-entries', [TimeEntryController::class, 'store'])->name('time-entries.store');
        Route::get('time-entries/{timeEntry}', [TimeEntryController::class, 'show'])->name('time-entries.show');
        Route::get('time-entries/{timeEntry}/edit', [TimeEntryController::class, 'edit'])->name('time-entries.edit');
        Route::patch('time-entries/{timeEntry}', [TimeEntryController::class, 'update'])->name('time-entries.update');
        Route::delete('time-entries/{timeEntry}', [TimeEntryController::class, 'destroy'])->name('time-entries.destroy');
        Route::post('time-entries/start', [TimeEntryController::class, 'start'])->name('time-entries.start');
        Route::post('time-entries/{timeEntry}/stop', [TimeEntryController::class, 'stop'])->name('time-entries.stop');
        Route::patch('time-entries/{timeEntry}/status', [TimeEntryController::class, 'updateStatus'])->name('time-entries.update-status');

        // Projects
        Route::get('projects', [\App\Http\Controllers\HR\ProjectController::class, 'index'])->name('projects.index');
        Route::get('projects/create', [\App\Http\Controllers\HR\ProjectController::class, 'create'])->name('projects.create');
        Route::post('projects', [\App\Http\Controllers\HR\ProjectController::class, 'store'])->name('projects.store');
        Route::get('projects/{project}', [\App\Http\Controllers\HR\ProjectController::class, 'show'])->name('projects.show');
        Route::get('projects/{project}/edit', [\App\Http\Controllers\HR\ProjectController::class, 'edit'])->name('projects.edit');
        Route::patch('projects/{project}', [\App\Http\Controllers\HR\ProjectController::class, 'update'])->name('projects.update');
        Route::delete('projects/{project}', [\App\Http\Controllers\HR\ProjectController::class, 'destroy'])->name('projects.destroy');

        // Project Members
        Route::get('projects/{project}/members', [\App\Http\Controllers\HR\ProjectController::class, 'members'])->name('projects.members');
        Route::post('projects/{project}/members', [\App\Http\Controllers\HR\ProjectController::class, 'storeMember'])->name('projects.members.store');
        Route::delete('projects/{project}/members/{user}', [\App\Http\Controllers\HR\ProjectController::class, 'destroyMember'])->name('projects.members.destroy');
    });

    // Project Manager Routes
    Route::prefix('hr/project-manager')->name('hr.project-manager.')->group(function () {
        // Team Management
        Route::get('team', [\App\Http\Controllers\HR\ProjectManager\TeamController::class, 'index'])->name('team.index');
        Route::get('team/{user}', [\App\Http\Controllers\HR\ProjectManager\TeamController::class, 'show'])->name('team.show');
        Route::post('team/add-member', [\App\Http\Controllers\HR\ProjectManager\TeamController::class, 'addMember'])->name('team.add-member');
        Route::post('team/remove-member', [\App\Http\Controllers\HR\ProjectManager\TeamController::class, 'removeMember'])->name('team.remove-member');

        // Time Entries Management
        Route::get('time-entries', [\App\Http\Controllers\HR\ProjectManager\TimeEntryController::class, 'index'])->name('time-entries.index');
        Route::get('time-entries/{timeEntry}', [\App\Http\Controllers\HR\ProjectManager\TimeEntryController::class, 'show'])->name('time-entries.show');
        Route::post('time-entries/{timeEntry}/approve', [\App\Http\Controllers\HR\ProjectManager\TimeEntryController::class, 'approve'])->name('time-entries.approve');
        Route::post('time-entries/{timeEntry}/reject', [\App\Http\Controllers\HR\ProjectManager\TimeEntryController::class, 'reject'])->name('time-entries.reject');
        Route::patch('time-entries/{timeEntry}/status', [\App\Http\Controllers\HR\ProjectManager\TimeEntryController::class, 'updateStatus'])->name('time-entries.update-status');

        // Leave Requests Management
        Route::get('leave-requests', [\App\Http\Controllers\HR\ProjectManager\LeaveRequestController::class, 'index'])->name('leave-requests.index');
        Route::get('leave-requests/{leaveRequest}', [\App\Http\Controllers\HR\ProjectManager\LeaveRequestController::class, 'show'])->name('leave-requests.show');
        Route::post('leave-requests/{leaveRequest}/approve', [\App\Http\Controllers\HR\ProjectManager\LeaveRequestController::class, 'approve'])->name('leave-requests.approve');
        Route::post('leave-requests/{leaveRequest}/reject', [\App\Http\Controllers\HR\ProjectManager\LeaveRequestController::class, 'reject'])->name('leave-requests.reject');
    });
});

// Organization creation routes (with additional middleware to prevent multiple organizations)
Route::middleware(['auth', 'verified', 'prevent_multiple_orgs'])->group(function () {
    Route::get('organizations/create', [OrganizationController::class, 'create'])->name('organizations.create');
    Route::post('organizations', [OrganizationController::class, 'store'])->name('organizations.store');
});

// Super Admin Routes
Route::middleware(['auth', 'verified', 'super_admin'])->prefix('super-admin')->name('super-admin.')->group(function () {
    Route::get('/dashboard', [SuperAdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/organizations', [SuperAdminController::class, 'organizations'])->name('organizations');
    Route::get('/users', [SuperAdminController::class, 'users'])->name('users');
    Route::get('/organizations/{organization}', [SuperAdminController::class, 'viewOrganization'])->name('organizations.show');
    Route::post('/organizations/{organization}/suspend', [SuperAdminController::class, 'suspendOrganization'])->name('organizations.suspend');
    Route::delete('/organizations/{organization}', [SuperAdminController::class, 'deleteOrganization'])->name('organizations.delete');
    Route::post('/users/{user}/toggle-super-admin', [SuperAdminController::class, 'toggleSuperAdmin'])->name('users.toggle-super-admin');
    Route::post('/users/{user}/force-promote', [SuperAdminController::class, 'forcePromoteToSuperAdmin'])->name('users.force-promote');

    // Plans management
    Route::resource('plans', \App\Http\Controllers\SuperAdmin\PlanController::class);
});

// Stripe webhooks (outside of auth middleware)
Route::post('/stripe/webhook', [SubscriptionController::class, 'webhook'])->name('stripe.webhook');

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
