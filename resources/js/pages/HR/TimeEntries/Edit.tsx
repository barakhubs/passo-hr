import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Clock, Save } from 'lucide-react';

interface Project {
    id: number;
    name: string;
    color: string;
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface User {
    id: number;
    name: string;
    email: string;
}

interface TimeEntry {
    id: number;
    description?: string;
    start_time: string;
    end_time?: string;
    date: string;
    project?: Project;
    is_billable: boolean;
    user: User;
}

interface Props {
    timeEntry: TimeEntry;
    projects: Project[];
    organization: Organization;
}

export default function TimeEntryEdit({ timeEntry, projects }: Props) {
    const { data, setData, patch, processing, errors } = useForm({
        description: timeEntry.description || '',
        start_time: timeEntry.start_time ? new Date(timeEntry.start_time).toTimeString().slice(0, 5) : '',
        end_time: timeEntry.end_time ? new Date(timeEntry.end_time).toTimeString().slice(0, 5) : '',
        date: timeEntry.date ? new Date(timeEntry.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        project_id: timeEntry.project?.id?.toString() || '',
        is_billable: timeEntry.is_billable,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(`/hr/time-entries/${timeEntry.id}`);
    };

    const calculateHours = () => {
        if (!data.start_time || !data.end_time) return 0;

        const start = new Date(`${data.date}T${data.start_time}`);
        const end = new Date(`${data.date}T${data.end_time}`);

        if (end <= start) return 0;

        const diffMs = end.getTime() - start.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);

        return Math.round(diffHours * 100) / 100; // Round to 2 decimal places
    };

    return (
        <AppLayout>
            <Head title={`Edit Time Entry - ${timeEntry.user.name}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/hr/time-entries">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Time Tracking
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Edit Time Entry</h1>
                            <p className="text-muted-foreground">Update time entry for {timeEntry.user.name}</p>
                        </div>
                    </div>
                </div>

                <div className="max-w-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Clock className="h-5 w-5" />
                                    <span>Time Entry Details</span>
                                </CardTitle>
                                <CardDescription>Update the time spent on a specific task or project</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Date */}
                                <div className="space-y-2">
                                    <Label htmlFor="date">Date</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={data.date}
                                        onChange={(e) => setData('date', e.target.value)}
                                        required
                                        key={`date-${timeEntry.id}`}
                                        className="w-full"
                                    />
                                    {errors.date && <p className="text-sm text-red-600">{errors.date}</p>}
                                </div>

                                {/* Project */}
                                <div className="space-y-2">
                                    <Label htmlFor="project">Project (Optional)</Label>
                                    <Select
                                        value={data.project_id || 'none'}
                                        onValueChange={(value) => setData('project_id', value === 'none' ? '' : value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a project" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">No project</SelectItem>
                                            {projects.map((project) => (
                                                <SelectItem key={project.id} value={project.id.toString()}>
                                                    <div className="flex items-center space-x-2">
                                                        <div className="h-3 w-3 rounded-full border" style={{ backgroundColor: project.color }} />
                                                        <span>{project.name}</span>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.project_id && <p className="text-sm text-red-600">{errors.project_id}</p>}
                                </div>

                                {/* Description */}
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        placeholder="Describe what you worked on..."
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        rows={3}
                                    />
                                    {errors.description && <p className="text-sm text-red-600">{errors.description}</p>}
                                </div>

                                {/* Time Range */}
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="start_time">Start Time</Label>
                                        <Input
                                            id="start_time"
                                            type="time"
                                            value={data.start_time}
                                            onChange={(e) => setData('start_time', e.target.value)}
                                            required
                                        />
                                        {errors.start_time && <p className="text-sm text-red-600">{errors.start_time}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="end_time">End Time</Label>
                                        <Input
                                            id="end_time"
                                            type="time"
                                            value={data.end_time}
                                            onChange={(e) => setData('end_time', e.target.value)}
                                            required
                                        />
                                        {errors.end_time && <p className="text-sm text-red-600">{errors.end_time}</p>}
                                    </div>
                                </div>

                                {/* Hours Calculation */}
                                {data.start_time && data.end_time && (
                                    <div className="rounded-lg bg-blue-50 p-4">
                                        <div className="text-sm text-blue-700">
                                            <strong>Total Hours:</strong> {calculateHours()} hours
                                        </div>
                                    </div>
                                )}

                                {/* Billable */}
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        id="is_billable"
                                        checked={data.is_billable}
                                        onChange={(e) => setData('is_billable', e.target.checked)}
                                        className="focus:ring-opacity-50 rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200"
                                    />
                                    <Label htmlFor="is_billable">This time is billable</Label>
                                </div>

                                <div className="flex justify-end space-x-4">
                                    <Button variant="outline" asChild>
                                        <Link href="/hr/time-entries">Cancel</Link>
                                    </Button>
                                    <Button type="submit" disabled={processing || !data.start_time || !data.end_time}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Updating...' : 'Update Entry'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
