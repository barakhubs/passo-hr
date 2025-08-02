import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { Clock, Edit, Eye, Filter, Plus, Search } from 'lucide-react';
import { useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    department?: string;
}

interface Project {
    id: number;
    name: string;
    color?: string;
}

interface TimeEntry {
    id: number;
    description?: string;
    start_time: string;
    end_time?: string;
    duration_minutes?: number;
    duration_hours?: number;
    hours?: number; // Legacy support
    date: string;
    project?: Project;
    status: string;
    is_billable: boolean;
    created_at: string;
    user: User;
    can_edit: boolean;
    can_delete: boolean;
    can_change_status: boolean;
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    organization: Organization;
    timeEntries: TimeEntry[];
    projects: Project[];
    canManageTime: boolean;
    isAdmin: boolean;
    statuses: Record<string, string>;
}

export default function TimeEntriesIndex({ timeEntries, projects, statuses }: Props) {
    const [searchTerm, setSearchTerm] = useState('');
    const [projectFilter, setProjectFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState('all');

    // Helper function to get date ranges
    const getDateRange = (filter: string) => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        switch (filter) {
            case 'today':
                return { start: today, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
            case 'thisWeek': {
                const startOfWeek = new Date(today);
                startOfWeek.setDate(today.getDate() - today.getDay());
                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(startOfWeek.getDate() + 7);
                return { start: startOfWeek, end: endOfWeek };
            }
            case 'lastWeek': {
                const startOfLastWeek = new Date(today);
                startOfLastWeek.setDate(today.getDate() - today.getDay() - 7);
                const endOfLastWeek = new Date(startOfLastWeek);
                endOfLastWeek.setDate(startOfLastWeek.getDate() + 7);
                return { start: startOfLastWeek, end: endOfLastWeek };
            }
            case 'thisMonth': {
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
                return { start: startOfMonth, end: endOfMonth };
            }
            case 'lastMonth': {
                const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                return { start: startOfLastMonth, end: endOfLastMonth };
            }
            default:
                return null;
        }
    };

    const filteredEntries = timeEntries.filter((entry) => {
        const matchesSearch =
            entry.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            entry.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            entry.project?.name.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesProject = projectFilter === 'all' || entry.project?.id.toString() === projectFilter;

        const matchesStatus = statusFilter === 'all' || entry.status === statusFilter;

        // Date filtering
        let matchesDate = true;
        if (dateFilter !== 'all') {
            const dateRange = getDateRange(dateFilter);
            if (dateRange) {
                const entryDate = new Date(entry.date);
                matchesDate = entryDate >= dateRange.start && entryDate < dateRange.end;
            }
        }

        return matchesSearch && matchesProject && matchesStatus && matchesDate;
    });

    const handleUpdateStatus = (entryId: number, status: string) => {
        router.patch(
            `/hr/time-entries/${entryId}/status`,
            { status },
            {
                preserveScroll: true,
                onSuccess: () => {
                    // Optional: Show success message
                },
            },
        );
    };

    const handleDeleteEntry = (entryId: number) => {
        if (confirm('Are you sure you want to delete this time entry?')) {
            router.delete(`/hr/time-entries/${entryId}`, {
                preserveScroll: true,
            });
        }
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

    const formatTime = (hours: number) => {
        // Handle NaN and undefined values
        if (isNaN(hours) || hours === null || hours === undefined) {
            return '0h 0m';
        }

        const wholeHours = Math.floor(hours);
        const minutes = Math.round((hours - wholeHours) * 60);
        return `${wholeHours}h ${minutes}m`;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatDateTime = (dateTimeString: string) => {
        return new Date(dateTimeString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const calculateTotalHours = (entries: TimeEntry[]) => {
        return entries.reduce((total, entry) => {
            return total + calculateEntryHours(entry);
        }, 0);
    };

    const calculateEntryHours = (entry: TimeEntry): number => {
        // Try different sources for hours calculation
        if (entry.duration_hours && !isNaN(entry.duration_hours)) {
            return entry.duration_hours;
        } else if (entry.hours && !isNaN(entry.hours)) {
            return entry.hours;
        } else if (entry.duration_minutes && !isNaN(entry.duration_minutes)) {
            return entry.duration_minutes / 60;
        } else if (entry.start_time && entry.end_time) {
            const start = new Date(entry.start_time);
            const end = new Date(entry.end_time);
            const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            return isNaN(hours) ? 0 : hours;
        }
        return 0;
    };

    const billableEntries = timeEntries.filter((entry) => entry.is_billable);
    const totalHours = calculateTotalHours(timeEntries);
    const totalBillableHours = calculateTotalHours(billableEntries);

    return (
        <AppLayout>
            <Head title="My Time Tracking" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">My Time Tracking</h1>
                        <p className="text-muted-foreground">Track and manage your personal time entries</p>
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" asChild>
                            <Link href="/hr/time-entries/create">
                                <Plus className="mr-2 h-4 w-4" />
                                Manual Entry
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{timeEntries.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
                            <Clock className="h-4 w-4 text-orange-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">
                                {timeEntries.filter((entry) => entry.status === 'pending').length}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatTime(totalHours)}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Billable Hours</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{formatTime(totalBillableHours)}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <div className="flex flex-col gap-4 md:flex-row">
                            <div className="flex flex-1 items-center space-x-2">
                                <Search className="h-4 w-4" />
                                <Input
                                    placeholder="Search by employee, description, or project..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="max-w-sm"
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <Filter className="h-4 w-4" />
                                <Select value={dateFilter} onValueChange={setDateFilter}>
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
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
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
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
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        {Object.entries(statuses).map(([key, label]) => (
                                            <SelectItem key={key} value={key}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* Time Entries Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Time Entries ({filteredEntries.length})</CardTitle>
                        <CardDescription>View and manage time tracking entries</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Project</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Time Period</TableHead>
                                    <TableHead>Hours</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredEntries.map((entry) => (
                                    <TableRow key={entry.id}>
                                        <TableCell>
                                            <span className="text-sm">{formatDate(entry.date)}</span>
                                        </TableCell>
                                        <TableCell>
                                            {entry.project ? (
                                                <Badge variant="outline" style={{ backgroundColor: entry.project.color }}>
                                                    {entry.project.name}
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground">No project</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm">{entry.description || 'No description'}</span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                <div>{formatDateTime(entry.start_time)}</div>
                                                {entry.end_time && <div className="text-muted-foreground">to {formatDateTime(entry.end_time)}</div>}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <span className="font-medium">{formatTime(calculateEntryHours(entry))}</span>
                                                {entry.is_billable && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        Billable
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-1">
                                                <Badge variant={getStatusBadgeVariant(entry.status)}>{statuses[entry.status] || entry.status}</Badge>
                                                {entry.can_change_status && (
                                                    <Select value={entry.status} onValueChange={(value) => handleUpdateStatus(entry.id, value)}>
                                                        <SelectTrigger className="h-6 w-6 border-none p-0">
                                                            <span className="sr-only">Change status</span>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {Object.entries(statuses).map(([key, label]) => (
                                                                <SelectItem key={key} value={key}>
                                                                    {label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={`/hr/time-entries/${entry.id}`}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                {entry.can_edit && (
                                                    <Button variant="outline" size="sm" asChild>
                                                        <Link href={`/hr/time-entries/${entry.id}/edit`}>
                                                            <Edit className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                )}
                                                {entry.can_delete && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleDeleteEntry(entry.id)}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        Delete
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        {filteredEntries.length === 0 && (
                            <div className="py-8 text-center">
                                <p className="text-muted-foreground">
                                    {searchTerm || projectFilter !== 'all' || statusFilter !== 'all' || dateFilter !== 'all'
                                        ? 'No time entries found matching your filters.'
                                        : 'No time entries found.'}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
