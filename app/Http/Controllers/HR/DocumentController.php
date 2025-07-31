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
            ->with(['user', 'uploader'])
            ->orderBy('created_at', 'desc');

        // Filter by document type
        if ($request->has('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }

        // Filter by user if not admin (show only own documents)
        if (!$user->isAdminOf($organization)) {
            $query->where('user_id', $user->id);
        } elseif ($request->has('user_id') && $request->user_id) {
            $query->where('user_id', $request->user_id);
        }

        $documents = $query->get();

        // Get employees for filter (admin only)
        $employees = $user->isAdminOf($organization)
            ? $organization->users()->orderBy('name')->get()
            : collect();

        return Inertia::render('HR/Documents/Index', [
            'documents' => $documents,
            'organization' => $organization,
            'documentTypes' => EmployeeDocument::getDocumentTypes(),
            'employees' => $employees,
            'canManageDocuments' => $user->isAdminOf($organization),
            'filters' => $request->only(['type', 'user_id']),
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
            ? $organization->users()->orderBy('name')->get()
            : collect([$user]); // Employees can only upload for themselves

        return Inertia::render('HR/Documents/Create', [
            'organization' => $organization,
            'documentTypes' => EmployeeDocument::getDocumentTypes(),
            'employees' => $employees,
            'canSelectEmployee' => $user->isAdminOf($organization),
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
            'user_id' => 'required|exists:users,id',
            'name' => 'required|string|max:255',
            'type' => 'required|in:' . implode(',', array_keys(EmployeeDocument::getDocumentTypes())),
            'file' => 'required|file|max:10240', // 10MB max
            'description' => 'nullable|string|max:500',
            'is_confidential' => 'boolean',
            'expiry_date' => 'nullable|date|after:today',
        ]);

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
            'name' => $validated['name'],
            'type' => $validated['type'],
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

        // Check permissions
        if (!$user->isAdminOf($organization) && $document->user_id !== $user->id) {
            abort(403);
        }

        $document->load(['user', 'uploader']);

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

        // Check permissions
        if (!$user->isAdminOf($organization) && $document->user_id !== $user->id) {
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
