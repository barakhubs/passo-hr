import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, Calendar, CheckCircle, Clock, Edit, PlayCircle, Users } from 'lucide-react';

interface TimeEntry {
    id: number;
    user: string;
    description: string;
    date: string;
    duration_minutes: number;
    is_billable: boolean;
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
    creator: string;
    project_manager?: {
        id: number;
        name: string;
        email: string;
    } | null;
    total_hours: number;
    billable_hours: number;
    is_active: boolean;
    is_overdue: boolean;
    created_at: string;
    time_entries: TimeEntry[];
}

interface Props {
    project: Project;
}

export default function ProjectShow({ project }: Props) {
    const getStatusBadge = (status: string) => {
        const variants = {
            active: 'default',
            completed: 'secondary',
            on_hold: 'outline',
            cancelled: 'destructive',
        } as const;

        return <Badge variant={variants[status as keyof typeof variants] || 'outline'}>{status.replace('_', ' ').toUpperCase()}</Badge>;
    };

    const getPriorityBadge = (priority: string) => {
        const variants = {
            low: 'outline',
            medium: 'secondary',
            high: 'default',
            critical: 'destructive',
        } as const;

        return <Badge variant={variants[priority as keyof typeof variants] || 'outline'}>{priority.toUpperCase()}</Badge>;
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'active':
                return <PlayCircle className="h-5 w-5 text-green-600" />;
            case 'completed':
                return <CheckCircle className="h-5 w-5 text-blue-600" />;
            case 'on_hold':
                return <AlertCircle className="h-5 w-5 text-yellow-600" />;
            case 'cancelled':
                return <AlertCircle className="h-5 w-5 text-red-600" />;
            default:
                return <PlayCircle className="h-5 w-5 text-gray-600" />;
        }
    };

    const formatCurrency = (amount?: number) => {
        if (!amount) return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatTime = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}:${mins.toString().padStart(2, '0')}`;
    };

    return (
        <AppLayout>
            <Head title={`Project - ${project.name}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/hr/projects">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Projects
                            </Link>
                        </Button>
                        <div className="flex items-center space-x-3">
                            <div className="h-4 w-4 rounded-full border" style={{ backgroundColor: project.color }} />
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
                                <p className="text-muted-foreground">Created by {project.creator}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button variant="outline" asChild>
                            <Link href={`/hr/projects/${project.id}/members`}>
                                <Users className="mr-2 h-4 w-4" />
                                Manage Members
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={`/hr/projects/${project.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Project
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Project Overview */}
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                {getStatusIcon(project.status)}
                                <span>Project Details</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Status</span>
                                <div className="flex items-center space-x-2">
                                    {getStatusBadge(project.status)}
                                    {project.is_overdue && <Badge variant="destructive">OVERDUE</Badge>}
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Priority</span>
                                {getPriorityBadge(project.priority)}
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Project Manager</span>
                                <span className="text-sm">
                                    {project.project_manager ? (
                                        <div className="text-right">
                                            <div className="font-medium">{project.project_manager.name}</div>
                                            <div className="text-xs text-muted-foreground">{project.project_manager.email}</div>
                                        </div>
                                    ) : (
                                        <span className="text-muted-foreground">HR (Default)</span>
                                    )}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Client</span>
                                <span className="text-sm">{project.client || 'Internal'}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Budget</span>
                                <span className="text-sm">{formatCurrency(project.budget)}</span>
                            </div>
                            {project.description && (
                                <div>
                                    <span className="text-sm font-medium">Description</span>
                                    <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Calendar className="h-5 w-5" />
                                <span>Timeline & Progress</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Start Date</span>
                                <span className="text-sm">{formatDate(project.start_date)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">End Date</span>
                                <span className="text-sm">{formatDate(project.end_date)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Total Hours</span>
                                <span className="text-sm font-semibold">{project.total_hours}h</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Billable Hours</span>
                                <span className="text-sm font-semibold text-green-600">{project.billable_hours}h</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Created</span>
                                <span className="text-sm">{formatDate(project.created_at)}</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Time Entries */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Clock className="h-5 w-5" />
                            <span>Recent Time Entries</span>
                        </CardTitle>
                        <CardDescription>Latest time entries logged for this project</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {project.time_entries.length === 0 ? (
                            <div className="py-8 text-center">
                                <Clock className="mx-auto h-12 w-12 text-muted-foreground" />
                                <h3 className="mt-2 text-sm font-semibold text-gray-900">No time entries</h3>
                                <p className="mt-1 text-sm text-muted-foreground">No time has been logged for this project yet.</p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>User</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Duration</TableHead>
                                        <TableHead>Billable</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {project.time_entries.map((entry) => (
                                        <TableRow key={entry.id}>
                                            <TableCell className="font-medium">{entry.user}</TableCell>
                                            <TableCell>
                                                <div className="max-w-[300px] truncate">{entry.description || 'No description'}</div>
                                            </TableCell>
                                            <TableCell>{formatDate(entry.date)}</TableCell>
                                            <TableCell>{formatTime(entry.duration_minutes)}</TableCell>
                                            <TableCell>
                                                {entry.is_billable ? (
                                                    <Badge variant="secondary">Billable</Badge>
                                                ) : (
                                                    <Badge variant="outline">Non-billable</Badge>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
