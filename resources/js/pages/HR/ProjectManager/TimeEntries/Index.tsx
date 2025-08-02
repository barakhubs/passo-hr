import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Check, Clock, Eye, Search, X } from 'lucide-react';
import { useState } from 'react';

interface TimeEntry {
    id: number;
    date: string;
    hours: number;
    description: string;
    status: 'pending' | 'approved' | 'rejected';
    user: {
        id: number;
        name: string;
    };
    project: {
        id: number;
        name: string;
    };
    created_at: string;
}

interface Project {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
}

interface Props {
    timeEntries: {
        data: TimeEntry[];
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
        meta: {
            current_page: number;
            from: number;
            last_page: number;
            path: string;
            per_page: number;
            to: number;
            total: number;
        };
    };
    projects: Project[];
    users: User[];
    filters: {
        search?: string;
        project_id?: string;
        status?: string;
        user_id?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Project Management', href: '/hr/project-manager/team' },
    { title: 'Team Time Entries', href: '/hr/project-manager/time-entries' },
];

export default function Index({ timeEntries, projects, users, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [projectFilter, setProjectFilter] = useState(filters.project_id || 'all');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [userFilter, setUserFilter] = useState(filters.user_id || 'all');

    const applyFilters = () => {
        router.get(
            '/hr/project-manager/time-entries',
            {
                search: search || undefined,
                project_id: projectFilter !== 'all' ? projectFilter : undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                user_id: userFilter !== 'all' ? userFilter : undefined,
            },
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const clearFilters = () => {
        setSearch('');
        setProjectFilter('all');
        setStatusFilter('all');
        setUserFilter('all');
        router.get(
            '/hr/project-manager/time-entries',
            {},
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const handleApprove = (timeEntryId: number) => {
        router.post(
            `/hr/project-manager/time-entries/${timeEntryId}/approve`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const handleReject = (timeEntryId: number) => {
        const reason = prompt('Reason for rejection (optional):');
        router.post(
            `/hr/project-manager/time-entries/${timeEntryId}/reject`,
            {
                rejection_reason: reason,
            },
            {
                preserveScroll: true,
            },
        );
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved':
                return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
            case 'rejected':
                return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Team Time Entries - Project Manager" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold">Team Time Entries</h1>
                    <p className="text-muted-foreground">Review and approve time entries from your team members</p>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Filters</CardTitle>
                        <CardDescription>Filter time entries by project, status, or team member</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                            <div className="relative">
                                <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="Search entries..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
                            </div>

                            <Select value={projectFilter} onValueChange={setProjectFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Projects" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Projects</SelectItem>
                                    {projects.map((project) => (
                                        <SelectItem key={project.id} value={project.id.toString()}>
                                            {project.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="approved">Approved</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select value={userFilter} onValueChange={setUserFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Team Members" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Team Members</SelectItem>
                                    {users.map((user) => (
                                        <SelectItem key={user.id} value={user.id.toString()}>
                                            {user.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <div className="flex gap-2">
                                <Button onClick={applyFilters} className="flex-1">
                                    Apply
                                </Button>
                                <Button onClick={clearFilters} variant="outline">
                                    Clear
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Time Entries Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Time Entries</CardTitle>
                        <CardDescription>{timeEntries?.meta?.total || 0} total entries found</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {(timeEntries?.data?.length || 0) === 0 ? (
                            <div className="py-8 text-center">
                                <Clock className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                                <h3 className="mb-2 text-lg font-medium">No time entries found</h3>
                                <p className="text-muted-foreground">No time entries match your current filters.</p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Team Member</TableHead>
                                        <TableHead>Project</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Hours</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(timeEntries?.data || []).map((entry) => (
                                        <TableRow key={entry.id}>
                                            <TableCell>
                                                <div className="font-medium">{entry.user.name}</div>
                                            </TableCell>
                                            <TableCell>{entry.project.name}</TableCell>
                                            <TableCell>{formatDate(entry.date)}</TableCell>
                                            <TableCell>{entry.hours}h</TableCell>
                                            <TableCell>
                                                <div className="max-w-xs truncate">{entry.description || '-'}</div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getStatusColor(entry.status)}>{entry.status}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/hr/project-manager/time-entries/${entry.id}`}>
                                                        <Button variant="ghost" size="sm">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    {entry.status === 'pending' && (
                                                        <>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleApprove(entry.id)}
                                                                className="text-green-600 hover:text-green-700"
                                                            >
                                                                <Check className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleReject(entry.id)}
                                                                className="text-red-600 hover:text-red-700"
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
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
