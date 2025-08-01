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

interface Props {
    projects: Project[];
    organization: Organization;
}

export default function TimeEntryCreate({ projects }: Props) {
    const { data, setData, post, processing } = useForm({
        description: '',
        start_time: '',
        end_time: '',
        date: new Date().toISOString().split('T')[0],
        project_id: '',
        is_billable: false as boolean,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/hr/time-entries');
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
            <Head title="New Time Entry" />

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
                            <h1 className="text-3xl font-bold tracking-tight">New Time Entry</h1>
                            <p className="text-muted-foreground">Log time spent on projects and tasks</p>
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
                                <CardDescription>Record the time spent on a specific task or project</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Date */}
                                <div className="space-y-2">
                                    <Label htmlFor="date">Date</Label>
                                    <Input id="date" type="date" value={data.date} onChange={(e) => setData('date', e.target.value)} required />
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

                                {/* Guidelines */}
                                <div className="rounded-lg bg-gray-50 p-4">
                                    <h4 className="mb-2 font-medium text-gray-900">Time Entry Guidelines</h4>
                                    <ul className="space-y-1 text-sm text-gray-600">
                                        <li>• Be as specific as possible in your description</li>
                                        <li>• Break down large tasks into smaller time blocks</li>
                                        <li>• Mark client work as billable when appropriate</li>
                                        <li>• Include travel time if applicable to the project</li>
                                    </ul>
                                </div>

                                <div className="flex justify-end space-x-4">
                                    <Button variant="outline" asChild>
                                        <Link href="/hr/time-entries">Cancel</Link>
                                    </Button>
                                    <Button type="submit" disabled={processing || !data.start_time || !data.end_time}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Saving...' : 'Save Entry'}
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
