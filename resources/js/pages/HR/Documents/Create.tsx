import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Upload } from 'lucide-react';
import { useState, type FormEvent } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    department?: string;
}

interface Project {
    id: number;
    name: string;
}

interface Props {
    documentTypes: Record<string, string>;
    accessLevels: Record<string, string>;
    categories: Record<string, string>;
    employees: User[];
    projects: Project[];
    canSelectEmployee: boolean;
    isAdmin: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Documents', href: '/hr/documents' },
    { title: 'Upload Document', href: '/hr/documents/create' },
];

export default function DocumentsCreate({ documentTypes, accessLevels, categories, employees, projects, canSelectEmployee, isAdmin }: Props) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        user_id: canSelectEmployee
            ? employees.find((emp) => emp.id === employees[0]?.id)?.id?.toString() || '' // Default to first employee (usually themselves) for admins
            : employees[0]?.id?.toString() || '',
        name: '',
        type: '',
        access_level: 'personal',
        project_id: '',
        category: 'none',
        file: null as File | null,
        description: '',
        is_confidential: false as boolean,
        expiry_date: '',
    });
    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        // Prepare submission data
        const submitData: Record<string, string | number | boolean | File | null> = {
            name: data.name,
            type: data.type,
            access_level: data.access_level,
            description: data.description,
            is_confidential: data.is_confidential,
            file: data.file,
        };

        // Only include user_id if we can select employee and it's set
        if (canSelectEmployee && data.user_id) {
            submitData.user_id = data.user_id;
        }

        // Only include project_id if access level is 'project' and project is selected
        if (data.access_level === 'project' && data.project_id) {
            submitData.project_id = data.project_id;
        }

        // Only include category if it's not 'none'
        if (data.category && data.category !== 'none') {
            submitData.category = data.category;
        }

        // Only include expiry_date if it's set
        if (data.expiry_date) {
            submitData.expiry_date = data.expiry_date;
        }

        post(route('hr.documents.store'), {
            onSuccess: () => reset(),
        });
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setSelectedFile(file);
        setData('file', file);

        // Auto-populate name if not set
        if (file && !data.name) {
            const nameWithoutExtension = file.name.replace(/\.[^/.]+$/, '');
            setData('name', nameWithoutExtension);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Upload Document" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Upload Document</h1>
                        <p className="text-muted-foreground">Upload a new employee document</p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/hr/documents">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Documents
                        </Link>
                    </Button>
                </div>

                {/* Upload Form */}
                <Card className="max-w-2xl">
                    <CardHeader>
                        <CardTitle>Document Information</CardTitle>
                        <CardDescription>Provide details about the document you're uploading</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Employee Selection */}
                            {canSelectEmployee && (
                                <div className="space-y-2">
                                    <Label htmlFor="user_id">Upload document for *</Label>
                                    <Select value={data.user_id} onValueChange={(value) => setData('user_id', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select an employee" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {employees.map((employee) => (
                                                <SelectItem key={employee.id} value={employee.id.toString()}>
                                                    {employee.name} ({employee.email})
                                                    {employee.id.toString() === employees[0]?.id?.toString() && ' - You'}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <p className="text-sm text-muted-foreground">
                                        As an admin, you can upload documents for any employee. By default, documents are created for yourself.
                                    </p>
                                    {errors.user_id && <p className="text-sm text-red-600">{errors.user_id}</p>}
                                </div>
                            )}

                            {/* Document Name */}
                            <div className="space-y-2">
                                <Label htmlFor="name">Document Name *</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Enter document name"
                                    required
                                />
                                {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                            </div>

                            {/* Document Type */}
                            <div className="space-y-2">
                                <Label htmlFor="type">Document Type *</Label>
                                <Select value={data.type} onValueChange={(value) => setData('type', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select document type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(documentTypes).map(([key, label]) => (
                                            <SelectItem key={key} value={key}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.type && <p className="text-sm text-red-600">{errors.type}</p>}
                            </div>

                            {/* Access Level */}
                            <div className="space-y-2">
                                <Label htmlFor="access_level">Access Level *</Label>
                                <Select value={data.access_level} onValueChange={(value) => setData('access_level', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select access level" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(accessLevels).map(([key, label]) => (
                                            <SelectItem key={key} value={key} disabled={key === 'organization' && !isAdmin}>
                                                {label}
                                                {key === 'organization' && !isAdmin && ' (Admin only)'}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.access_level && <p className="text-sm text-red-600">{errors.access_level}</p>}
                            </div>

                            {/* Project Selection (only for project documents) */}
                            {data.access_level === 'project' && (
                                <div className="space-y-2">
                                    <Label htmlFor="project_id">Project *</Label>
                                    <Select value={data.project_id} onValueChange={(value) => setData('project_id', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a project" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {projects.length > 0 ? (
                                                projects.map((project) => (
                                                    <SelectItem key={project.id} value={project.id.toString()}>
                                                        {project.name}
                                                    </SelectItem>
                                                ))
                                            ) : (
                                                <SelectItem value="no-projects" disabled>
                                                    No projects assigned
                                                </SelectItem>
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {projects.length === 0 && (
                                        <p className="text-sm text-muted-foreground">
                                            You are not assigned to any projects. Contact your administrator to be assigned to projects.
                                        </p>
                                    )}
                                    {errors.project_id && <p className="text-sm text-red-600">{errors.project_id}</p>}
                                </div>
                            )}

                            {/* Category */}
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Select value={data.category} onValueChange={(value) => setData('category', value === 'none' ? '' : value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">No Category</SelectItem>
                                        {Object.entries(categories).map(([key, label]) => (
                                            <SelectItem key={key} value={key}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.category && <p className="text-sm text-red-600">{errors.category}</p>}
                            </div>

                            {/* File Upload */}
                            <div className="space-y-2">
                                <Label htmlFor="file">File *</Label>
                                <div className="flex w-full items-center justify-center">
                                    <label
                                        htmlFor="file"
                                        className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100"
                                    >
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <Upload className="mb-4 h-8 w-8 text-gray-500" />
                                            <p className="mb-2 text-sm text-gray-500">
                                                <span className="font-semibold">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="text-xs text-gray-500">PDF, DOC, DOCX, JPG, PNG, TXT</p>
                                            <p className="text-xs text-gray-500">Maximum file size: 5MB</p>
                                        </div>
                                        <Input
                                            id="file"
                                            type="file"
                                            onChange={handleFileChange}
                                            className="hidden"
                                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
                                            required
                                        />
                                    </label>
                                </div>
                                {selectedFile && (
                                    <div className="rounded-lg bg-gray-50 p-3">
                                        <p className="text-sm font-medium">{selectedFile.name}</p>
                                        <p className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</p>
                                        {selectedFile.size > 10 * 1024 * 1024 && (
                                            <p className="mt-1 text-xs text-red-600">⚠️ File exceeds 10MB limit</p>
                                        )}
                                    </div>
                                )}
                                {errors.file && <p className="text-sm text-red-600">{errors.file}</p>}
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Add any additional notes about this document"
                                    rows={3}
                                />
                                {errors.description && <p className="text-sm text-red-600">{errors.description}</p>}
                            </div>

                            {/* Expiry Date */}
                            <div className="space-y-2">
                                <Label htmlFor="expiry_date">Expiry Date</Label>
                                <Input
                                    id="expiry_date"
                                    type="date"
                                    value={data.expiry_date}
                                    onChange={(e) => setData('expiry_date', e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                />
                                {errors.expiry_date && <p className="text-sm text-red-600">{errors.expiry_date}</p>}
                            </div>

                            {/* Confidential Checkbox */}
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="is_confidential"
                                    checked={data.is_confidential}
                                    onCheckedChange={(checked) => setData('is_confidential', checked === true)}
                                />
                                <Label htmlFor="is_confidential" className="text-sm font-medium">
                                    Mark as confidential
                                </Label>
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end space-x-2">
                                <Button variant="outline" type="button" asChild>
                                    <Link href="/hr/documents">Cancel</Link>
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing || !data.file || (selectedFile ? selectedFile.size > 10 * 1024 * 1024 : false)}
                                >
                                    {processing ? 'Uploading...' : 'Upload Document'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
