import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Clock, Eye, Search } from 'lucide-react';
import { useState } from 'react';

interface TimeEntry {
    id: number;
    date: string;
    hours: number;
    description: string;
    status: 'pending' | 'approved' | 'rejected' | 'stopped' | 'running';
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
    statuses: Record<string, string>;
    filters: {
        search?: string;
        project_id?: string;
        status?: string;
        user_id?: string;
        date_filter?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Project Management', href: '/hr/project-manager/team' },
    { title: 'Team Time Entries', href: '/hr/project-manager/time-entries' },
];

export default function Index({ timeEntries, projects, users, statuses, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [projectFilter, setProjectFilter] = useState(filters.project_id || 'all');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [userFilter, setUserFilter] = useState(filters.user_id || 'all');
    const [dateFilter, setDateFilter] = useState(filters.date_filter || 'all');

    // Dialog state for rejection
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [rejectingEntryId, setRejectingEntryId] = useState<number | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');

    const applyFilters = () => {
        router.get(
            '/hr/project-manager/time-entries',
            {
                search: search || undefined,
                project_id: projectFilter !== 'all' ? projectFilter : undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                user_id: userFilter !== 'all' ? userFilter : undefined,
                date_filter: dateFilter !== 'all' ? dateFilter : undefined,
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
        setDateFilter('all');
        router.get(
            '/hr/project-manager/time-entries',
            {},
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const handleStatusUpdate = (entryId: number, status: string) => {
        if (status === 'rejected') {
            // Open dialog for rejection reason
            setRejectingEntryId(entryId);
            setRejectDialogOpen(true);
        } else if (status === 'approved') {
            // Direct approve
            router.post(
                `/hr/project-manager/time-entries/${entryId}/approve`,
                {},
                {
                    preserveScroll: true,
                },
            );
        } else {
            // For other status changes
            router.patch(
                `/hr/project-manager/time-entries/${entryId}/status`,
                { status },
                {
                    preserveScroll: true,
                },
            );
        }
    };

    const handleRejectConfirm = () => {
        if (rejectingEntryId) {
            router.post(
                `/hr/project-manager/time-entries/${rejectingEntryId}/reject`,
                {
                    rejection_reason: rejectionReason,
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setRejectDialogOpen(false);
                        setRejectingEntryId(null);
                        setRejectionReason('');
                    },
                },
            );
        }
    };

    const handleRejectCancel = () => {
        setRejectDialogOpen(false);
        setRejectingEntryId(null);
        setRejectionReason('');
    };

    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
            case 'stopped':
            case 'submitted':
                return 'secondary';
            case 'pending':
                return 'outline';
            case 'approved':
                return 'default';
            case 'rejected':
                return 'destructive';
            default:
                return 'secondary';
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

                            <Select value={dateFilter} onValueChange={setDateFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Dates" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Dates</SelectItem>
                                    <SelectItem value="today">Today</SelectItem>
                                    <SelectItem value="thisWeek">This Week</SelectItem>
                                    <SelectItem value="lastWeek">Last Week</SelectItem>
                                    <SelectItem value="thisMonth">This Month</SelectItem>
                                    <SelectItem value="lastMonth">Last Month</SelectItem>
                                </SelectContent>
                            </Select>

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
                                    {Object.entries(statuses).map(([key, label]) => (
                                        <SelectItem key={key} value={key}>
                                            {label}
                                        </SelectItem>
                                    ))}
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
                        <CardDescription>
                            Showing {timeEntries?.data?.length || 0} {(timeEntries?.data?.length || 0) === 1 ? 'entry' : 'entries'}
                            {timeEntries?.meta?.total && ` of ${timeEntries?.meta?.total} total`}
                            {(search || projectFilter !== 'all' || statusFilter !== 'all' || userFilter !== 'all' || dateFilter !== 'all') &&
                                ' (filtered)'}
                        </CardDescription>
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
                                                <div className="flex items-center space-x-1">
                                                    <Badge variant={getStatusBadgeVariant(entry.status)}>
                                                        {statuses[entry.status] || entry.status}
                                                    </Badge>
                                                    <Select value={entry.status} onValueChange={(value) => handleStatusUpdate(entry.id, value)}>
                                                        <SelectTrigger className="h-6 w-6 border-none p-0">
                                                            <span className="sr-only">Change status</span>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="approved">Approve</SelectItem>
                                                            <SelectItem value="rejected">Reject</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/hr/project-manager/time-entries/${entry.id}`}>
                                                        <Button variant="outline" size="sm">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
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

            {/* Rejection Dialog */}
            <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Time Entry</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for rejecting this time entry. This will help the employee understand what needs to be corrected.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="rejectionReason">Rejection Reason</Label>
                            <Textarea
                                id="rejectionReason"
                                placeholder="Enter the reason for rejection..."
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                className="mt-2"
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={handleRejectCancel}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleRejectConfirm}>
                            Reject Entry
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
