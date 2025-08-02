import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, FolderOpen, Save } from 'lucide-react';

interface User {
    id: number;
    name: string;
    email: string;
}

interface Project {
    id: number;
    name: string;
    description?: string;
    status: string;
    priority: string;
    start_date?: string;
    end_date?: string;
    budget?: number;
    client?: string;
    color: string;
    project_manager_id?: number;
}

interface Props {
    project: Project;
    organizationUsers: User[];
}

export default function ProjectEdit({ project, organizationUsers }: Props) {
    const { data, setData, patch, processing, errors } = useForm({
        name: project.name || '',
        description: project.description || '',
        status: project.status || 'active',
        priority: project.priority || 'medium',
        start_date: project.start_date || '',
        end_date: project.end_date || '',
        budget: project.budget ? project.budget.toString() : '',
        client: project.client || '',
        color: project.color || '#3B82F6',
        project_manager_id: project.project_manager_id ? project.project_manager_id.toString() : 'none',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(`/hr/projects/${project.id}`);
    };

    const statusOptions = [
        { value: 'active', label: 'Active' },
        { value: 'on_hold', label: 'On Hold' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
    ];

    const priorityOptions = [
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' },
        { value: 'critical', label: 'Critical' },
    ];

    const colorOptions = [
        '#3B82F6',
        '#EF4444',
        '#10B981',
        '#F59E0B',
        '#8B5CF6',
        '#EC4899',
        '#06B6D4',
        '#84CC16',
        '#F97316',
        '#6366F1',
        '#14B8A6',
        '#F43F5E',
    ];

    return (
        <AppLayout>
            <Head title={`Edit Project - ${project.name}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/hr/projects/${project.id}`}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Project
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Edit Project</h1>
                            <p className="text-muted-foreground">Update project details and settings</p>
                        </div>
                    </div>
                </div>

                <div className="max-w-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <FolderOpen className="h-5 w-5" />
                                    <span>Project Details</span>
                                </CardTitle>
                                <CardDescription>Basic information about the project</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Project Name */}
                                <div className="space-y-2">
                                    <Label htmlFor="name">Project Name *</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="Enter project name"
                                        required
                                    />
                                    {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                                </div>

                                {/* Description */}
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Describe the project goals and requirements"
                                        rows={3}
                                    />
                                    {errors.description && <p className="text-sm text-red-600">{errors.description}</p>}
                                </div>

                                {/* Status and Priority */}
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status *</Label>
                                        <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {statusOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.status && <p className="text-sm text-red-600">{errors.status}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="priority">Priority *</Label>
                                        <Select value={data.priority} onValueChange={(value) => setData('priority', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select priority" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {priorityOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.priority && <p className="text-sm text-red-600">{errors.priority}</p>}
                                    </div>
                                </div>

                                {/* Project Manager */}
                                <div className="space-y-2">
                                    <Label htmlFor="project_manager_id">Project Manager</Label>
                                    <Select
                                        value={data.project_manager_id || 'none'}
                                        onValueChange={(value) => setData('project_manager_id', value === 'none' ? '' : value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select project manager (default: HR)" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">No specific manager (HR will manage)</SelectItem>
                                            {organizationUsers.map((user) => (
                                                <SelectItem key={user.id} value={user.id.toString()}>
                                                    {user.name} ({user.email})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.project_manager_id && <p className="text-sm text-red-600">{errors.project_manager_id}</p>}
                                    <p className="text-sm text-muted-foreground">
                                        The project manager can approve time entries and manage team assignments for this project.
                                    </p>
                                </div>

                                {/* Timeline */}
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="start_date">Start Date</Label>
                                        <Input
                                            id="start_date"
                                            type="date"
                                            value={data.start_date}
                                            onChange={(e) => setData('start_date', e.target.value)}
                                        />
                                        {errors.start_date && <p className="text-sm text-red-600">{errors.start_date}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="end_date">End Date</Label>
                                        <Input
                                            id="end_date"
                                            type="date"
                                            value={data.end_date}
                                            onChange={(e) => setData('end_date', e.target.value)}
                                        />
                                        {errors.end_date && <p className="text-sm text-red-600">{errors.end_date}</p>}
                                    </div>
                                </div>

                                {/* Budget and Client */}
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="budget">Budget (USD)</Label>
                                        <Input
                                            id="budget"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={data.budget}
                                            onChange={(e) => setData('budget', e.target.value)}
                                            placeholder="0.00"
                                        />
                                        {errors.budget && <p className="text-sm text-red-600">{errors.budget}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="client">Client</Label>
                                        <Input
                                            id="client"
                                            type="text"
                                            value={data.client}
                                            onChange={(e) => setData('client', e.target.value)}
                                            placeholder="Client name (optional)"
                                        />
                                        {errors.client && <p className="text-sm text-red-600">{errors.client}</p>}
                                    </div>
                                </div>

                                {/* Color */}
                                <div className="space-y-2">
                                    <Label htmlFor="color">Project Color *</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {colorOptions.map((color) => (
                                            <button
                                                key={color}
                                                type="button"
                                                className={`h-8 w-8 rounded-full border-2 transition-all ${
                                                    data.color === color ? 'scale-110 border-gray-900' : 'border-gray-300 hover:border-gray-500'
                                                }`}
                                                style={{ backgroundColor: color }}
                                                onClick={() => setData('color', color)}
                                                aria-label={`Select color ${color}`}
                                            />
                                        ))}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Label htmlFor="custom_color">Custom Color:</Label>
                                        <Input
                                            id="custom_color"
                                            type="color"
                                            value={data.color}
                                            onChange={(e) => setData('color', e.target.value)}
                                            className="h-8 w-16 border-0 p-0"
                                        />
                                    </div>
                                    {errors.color && <p className="text-sm text-red-600">{errors.color}</p>}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Submit Button */}
                        <div className="flex justify-end space-x-2">
                            <Button type="button" variant="outline" asChild>
                                <Link href={`/hr/projects/${project.id}`}>Cancel</Link>
                            </Button>
                            <Button type="submit" disabled={processing}>
                                <Save className="mr-2 h-4 w-4" />
                                {processing ? 'Updating...' : 'Update Project'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
