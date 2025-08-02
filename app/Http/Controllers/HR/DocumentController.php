<?php

namespace App\Http\Controllers\HR;

use App\Http\Controllers\Controller;
use App\Models\EmployeeDocument;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class DocumentController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization) {
            return redirect()->route('organizations.index')
                ->with('error', 'Please select an organization first.');
        }

        $query = $organization->employeeDocuments()
            ->with(['user', 'uploader', 'project'])
            ->orderBy('created_at', 'desc');

        // Access control based on user role and document type
        if ($user->isAdminOf($organization)) {
            // HR/Admin can see all documents
            // No additional filtering needed
        } else {
            // Regular employees and project managers
            $query->where(function ($q) use ($user) {
                // Personal documents - only own documents
                $q->where(function ($personal) use ($user) {
                    $personal->where('access_level', 'personal')
                        ->where('user_id', $user->id);
                })
                    // Organization documents - all users can see
                    ->orWhere('access_level', 'organization')
                    // Project documents - project members AND project managers can see
                    ->orWhere(function ($project) use ($user) {
                        $project->where('access_level', 'project')
                            ->where(function ($projectAccess) use ($user) {
                                // Either user is a project member (via pivot table)
                                $projectAccess->whereHas('project.users', function ($projectUsers) use ($user) {
                                    $projectUsers->where('users.id', $user->id);
                                })
                                    // OR user is the project manager (via project_manager_id)
                                    ->orWhereHas('project', function ($projectManager) use ($user) {
                                        $projectManager->where('project_manager_id', $user->id);
                                    });
                            });
                    });
            });
        }

        // Filter by document type
        if ($request->has('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }

        // Filter by access level
        if ($request->has('access_level') && $request->access_level !== 'all') {
            $query->where('access_level', $request->access_level);
        }

        // Filter by project (if user has access)
        if ($request->has('project_id') && $request->project_id) {
            $query->where('project_id', $request->project_id);
        }

        // Filter by user if admin
        if ($user->isAdminOf($organization) && $request->has('user_id') && $request->user_id) {
            $query->where('user_id', $request->user_id);
        }

        $documents = $query->get();

        // Get employees for filter (admin only)
        $employees = $user->isAdminOf($organization)
            ? $organization->users()->orderBy('name')->get()
            : collect();

        // Get projects user has access to
        if ($user->isAdminOf($organization)) {
            $projects = $organization->projects()->orderBy('name')->get();
        } else {
            // Get projects where user is a member OR where user is the project manager
            $memberProjects = $user->projects()->get();
            $managedProjects = $user->assignedProjects()->get();

            // Combine and remove duplicates
            $projects = $memberProjects->merge($managedProjects)->unique('id')->sortBy('name')->values();
        }

        return Inertia::render('HR/Documents/Index', [
            'documents' => $documents,
            'organization' => $organization,
            'documentTypes' => EmployeeDocument::getDocumentTypes(),
            'accessLevels' => EmployeeDocument::getAccessLevels(),
            'categories' => EmployeeDocument::getCategories(),
            'employees' => $employees,
            'projects' => $projects,
            'canManageDocuments' => $user->isAdminOf($organization),
            'filters' => $request->only(['type', 'access_level', 'project_id', 'user_id']),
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

        // Get employees for selection (admin can upload for any employee)
        $employees = $user->isAdminOf($organization)
            ? $organization->users()->orderByRaw("CASE WHEN users.id = ? THEN 0 ELSE 1 END, users.name", [$user->id])->get()
            : collect([$user]); // Employees can only upload for themselves

        // Get projects for project documents
        if ($user->isAdminOf($organization)) {
            $projects = $organization->projects()->orderBy('name')->get();
        } else {
            // Get projects where user is a member OR where user is the project manager
            $memberProjects = $user->projects()->get();
            $managedProjects = $user->assignedProjects()->get();

            // Combine and remove duplicates
            $projects = $memberProjects->merge($managedProjects)->unique('id')->sortBy('name')->values();
        }

        return Inertia::render('HR/Documents/Create', [
            'organization' => $organization,
            'documentTypes' => EmployeeDocument::getDocumentTypes(),
            'accessLevels' => EmployeeDocument::getAccessLevels(),
            'categories' => EmployeeDocument::getCategories(),
            'employees' => $employees,
            'projects' => $projects,
            'canSelectEmployee' => $user->isAdminOf($organization),
            'isAdmin' => $user->isAdminOf($organization),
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

        // Check for post size limit exceeded
        if (empty($_POST) && empty($_FILES) && $_SERVER['CONTENT_LENGTH'] > 0) {
            $displayMaxSize = ini_get('post_max_size');
            return back()->withErrors([
                'file' => "The uploaded file is too large. Maximum allowed size is {$displayMaxSize}."
            ])->withInput();
        }

        try {
            $validated = $request->validate([
                'user_id' => 'nullable|exists:users,id',
                'name' => 'required|string|max:255',
                'type' => 'required|in:' . implode(',', array_keys(EmployeeDocument::getDocumentTypes())),
                'access_level' => 'required|in:' . implode(',', array_keys(EmployeeDocument::getAccessLevels())),
                'project_id' => 'nullable|exists:projects,id',
                'category' => 'nullable|in:' . implode(',', array_keys(EmployeeDocument::getCategories())),
                'file' => 'required|file|max:5120', // 5MB max
                'description' => 'nullable|string|max:500',
                'is_confidential' => 'boolean',
                'expiry_date' => 'nullable|date|after:today',
            ], [
                'file.required' => 'Please select a file to upload.',
                'file.file' => 'The uploaded file is not valid.',
                'file.max' => 'The file size cannot exceed 10MB.',
                'name.required' => 'Document name is required.',
                'type.required' => 'Please select a document type.',
                'access_level.required' => 'Please select an access level.',
                'project_id.exists' => 'The selected project is invalid.',
                'expiry_date.after' => 'Expiry date must be a future date.',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return back()->withErrors($e->errors())->withInput();
        }

        // Default to current user if no user_id provided (admin creating for themselves)
        if (empty($validated['user_id'])) {
            $validated['user_id'] = $user->id;
        }

        // Additional validation for access levels
        if ($validated['access_level'] === 'project' && empty($validated['project_id'])) {
            return back()->withErrors(['project_id' => 'Project is required for project documents.']);
        }

        if ($validated['access_level'] === 'organization' && !$user->isAdminOf($organization)) {
            return back()->withErrors(['access_level' => 'Only HR/Admin can create organization documents.']);
        }

        // Check if user belongs to organization
        if (!$organization->users()->where('users.id', $validated['user_id'])->exists()) {
            return back()->withErrors(['user_id' => 'Selected user does not belong to this organization.']);
        }

        // Check permissions - admin can upload for anyone, employees only for themselves
        if (!$user->isAdminOf($organization) && $validated['user_id'] != $user->id) {
            abort(403);
        }

        $file = $request->file('file');
        $filename = time() . '_' . $file->getClientOriginalName();
        $path = $file->storeAs('documents/' . $organization->id, $filename, 'private');

        EmployeeDocument::create([
            'user_id' => $validated['user_id'],
            'organization_id' => $organization->id,
            'project_id' => $validated['project_id'],
            'name' => $validated['name'],
            'type' => $validated['type'],
            'access_level' => $validated['access_level'],
            'category' => $validated['category'],
            'file_path' => $path,
            'file_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
            'uploaded_by' => $user->id,
            'description' => $validated['description'],
            'is_confidential' => $validated['is_confidential'] ?? false,
            'expiry_date' => $validated['expiry_date'],
        ]);

        return redirect()->route('hr.documents.index')
            ->with('success', 'Document uploaded successfully.');
    }

    public function show(Request $request, EmployeeDocument $document)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $document->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions based on access level
        $hasAccess = false;

        if ($user->isAdminOf($organization)) {
            // HR/Admin can access all documents
            $hasAccess = true;
        } elseif ($document->access_level === 'personal' && $document->user_id === $user->id) {
            // Personal documents - only owner can access
            $hasAccess = true;
        } elseif ($document->access_level === 'organization') {
            // Organization documents - all organization members can access
            $hasAccess = true;
        } elseif ($document->access_level === 'project' && $document->project) {
            // Project documents - project members AND project managers can access
            $hasAccess = $document->project->users()->where('users.id', $user->id)->exists()
                || $document->project->project_manager_id === $user->id;
        }

        if (!$hasAccess) {
            abort(403);
        }

        $document->load(['user', 'uploader', 'project']);

        return Inertia::render('HR/Documents/Show', [
            'document' => $document,
            'organization' => $organization,
            'canEdit' => $user->isAdminOf($organization) || $document->uploaded_by === $user->id,
            'canDelete' => $user->isAdminOf($organization) || $document->uploaded_by === $user->id,
        ]);
    }

    public function download(Request $request, EmployeeDocument $document)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $document->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions based on access level (same as show method)
        $hasAccess = false;

        if ($user->isAdminOf($organization)) {
            $hasAccess = true;
        } elseif ($document->access_level === 'personal' && $document->user_id === $user->id) {
            $hasAccess = true;
        } elseif ($document->access_level === 'organization') {
            $hasAccess = true;
        } elseif ($document->access_level === 'project' && $document->project) {
            $hasAccess = $document->project->users()->where('users.id', $user->id)->exists()
                || $document->project->project_manager_id === $user->id;
        }

        if (!$hasAccess) {
            abort(403);
        }

        // Check if file exists
        if (!Storage::disk('private')->exists($document->file_path)) {
            return back()->with('error', 'File not found.');
        }

        return response()->download(
            Storage::disk('private')->path($document->file_path),
            $document->file_name
        );
    }

    public function edit(Request $request, EmployeeDocument $document)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $document->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions
        if (!$user->isAdminOf($organization) && $document->uploaded_by !== $user->id) {
            abort(403);
        }

        $document->load(['user', 'uploader']);

        return Inertia::render('HR/Documents/Edit', [
            'document' => $document,
            'organization' => $organization,
            'documentTypes' => EmployeeDocument::getDocumentTypes(),
        ]);
    }

    public function update(Request $request, EmployeeDocument $document)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $document->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions
        if (!$user->isAdminOf($organization) && $document->uploaded_by !== $user->id) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'type' => 'sometimes|in:' . implode(',', array_keys(EmployeeDocument::getDocumentTypes())),
            'description' => 'nullable|string|max:500',
            'is_confidential' => 'boolean',
            'expiry_date' => 'nullable|date|after:today',
        ]);

        $document->update($validated);

        return redirect()->route('hr.documents.show', $document)
            ->with('success', 'Document updated successfully.');
    }

    public function destroy(Request $request, EmployeeDocument $document)
    {
        $user = $request->user();
        $organization = $user->currentOrganization();

        if (!$organization || $document->organization_id !== $organization->id) {
            abort(404);
        }

        // Check permissions
        if (!$user->isAdminOf($organization) && $document->uploaded_by !== $user->id) {
            abort(403);
        }

        // Delete file from storage
        if (Storage::disk('private')->exists($document->file_path)) {
            Storage::disk('private')->delete($document->file_path);
        }

        $document->delete();

        return redirect()->route('hr.documents.index')
            ->with('success', 'Document deleted successfully.');
    }
}
