import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { Clock, DollarSign, Eye, FolderOpen, Plus, Users } from 'lucide-react';

interface Project {
    id: number;
    name: string;
    description?: string;
    status: 'active' | 'completed' | 'on_hold' | 'cancelled';
    priority: 'low' | 'medium' | 'high' | 'critical';
    start_date?: string;
    end_date?: string;
    budget?: number;
    client?: string;
    color: string;
    creator: string;
    time_entries_count: number;
    total_hours: number;
    billable_hours: number;
    is_active: boolean;
    is_overdue: boolean;
    created_at: string;
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface Stats {
    total: number;
    active: number;
    completed: number;
    overdue: number;
}

interface Props {
    projects: Project[];
    organization: Organization;
    stats: Stats;
}

export default function ProjectsIndex({ projects, stats }: Props) {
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
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <AppLayout>
            <Head title="Projects" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
                        <p className="text-muted-foreground">Manage your organization's projects and track progress</p>
                    </div>
                    <Button asChild>
                        <Link href="/hr/projects/create">
                            <Plus className="mr-2 h-4 w-4" />
                            New Project
                        </Link>
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
                            <FolderOpen className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.active}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Completed Projects</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.completed}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Overdue Projects</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Projects Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Projects ({projects.length})</CardTitle>
                        <CardDescription>View and manage all organization projects</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Project</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Priority</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Budget</TableHead>
                                    <TableHead>Hours</TableHead>
                                    <TableHead>Timeline</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {projects.map((project) => (
                                    <TableRow key={project.id}>
                                        <TableCell>
                                            <div className="flex items-center space-x-3">
                                                <div className="h-3 w-3 rounded-full border" style={{ backgroundColor: project.color }} />
                                                <div>
                                                    <div className="font-medium">{project.name}</div>
                                                    {project.description && (
                                                        <div className="max-w-[200px] truncate text-sm text-muted-foreground">
                                                            {project.description}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {getStatusBadge(project.status)}
                                            {project.is_overdue && (
                                                <Badge variant="destructive" className="ml-1">
                                                    OVERDUE
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>{getPriorityBadge(project.priority)}</TableCell>
                                        <TableCell>
                                            <div className="text-sm">{project.client || 'Internal'}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">{formatCurrency(project.budget)}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                <div>{project.total_hours}h total</div>
                                                <div className="text-muted-foreground">{project.billable_hours}h billable</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                <div>{formatDate(project.start_date)}</div>
                                                {project.end_date && <div className="text-muted-foreground">to {formatDate(project.end_date)}</div>}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={`/hr/projects/${project.id}`}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={`/hr/projects/${project.id}/members`}>
                                                        <Users className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        {projects.length === 0 && (
                            <div className="py-8 text-center">
                                <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                                <h3 className="mt-2 text-sm font-semibold text-gray-900">No projects</h3>
                                <p className="mt-1 text-sm text-muted-foreground">Get started by creating a new project.</p>
                                <div className="mt-6">
                                    <Button asChild>
                                        <Link href="/hr/projects/create">
                                            <Plus className="mr-2 h-4 w-4" />
                                            New Project
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
