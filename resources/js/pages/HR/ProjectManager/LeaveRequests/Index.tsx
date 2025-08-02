import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Calendar, Check, Eye, Search, X } from 'lucide-react';
import { useState } from 'react';

interface LeaveRequest {
    id: number;
    type: string;
    start_date: string;
    end_date: string;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected';
    user: {
        id: number;
        name: string;
    };
    created_at: string;
}

interface User {
    id: number;
    name: string;
}

interface Props {
    leaveRequests: {
        data: LeaveRequest[];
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
    users: User[];
    filters: {
        search?: string;
        status?: string;
        user_id?: string;
        type?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Project Management', href: '/hr/project-manager/team' },
    { title: 'Team Leave Requests', href: '/hr/project-manager/leave-requests' },
];

export default function Index({ leaveRequests, users, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [userFilter, setUserFilter] = useState(filters.user_id || 'all');
    const [typeFilter, setTypeFilter] = useState(filters.type || 'all');

    const applyFilters = () => {
        router.get(
            '/hr/project-manager/leave-requests',
            {
                search: search || undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                user_id: userFilter !== 'all' ? userFilter : undefined,
                type: typeFilter !== 'all' ? typeFilter : undefined,
            },
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('all');
        setUserFilter('all');
        setTypeFilter('all');
        router.get(
            '/hr/project-manager/leave-requests',
            {},
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const handleApprove = (leaveRequestId: number) => {
        router.post(
            `/hr/project-manager/leave-requests/${leaveRequestId}/approve`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const handleReject = (leaveRequestId: number) => {
        const reason = prompt('Reason for rejection (optional):');
        router.post(
            `/hr/project-manager/leave-requests/${leaveRequestId}/reject`,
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

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'vacation':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
            case 'sick':
                return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
            case 'personal':
                return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
            case 'maternity':
            case 'paternity':
                return 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    const calculateDays = (startDate: string, endDate: string) => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const timeDiff = end.getTime() - start.getTime();
        return Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Team Leave Requests - Project Manager" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold">Team Leave Requests</h1>
                    <p className="text-muted-foreground">Review and approve leave requests from your team members</p>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle>Filters</CardTitle>
                        <CardDescription>Filter leave requests by status, type, or team member</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                            <div className="relative">
                                <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="Search requests..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
                            </div>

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

                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="vacation">Vacation</SelectItem>
                                    <SelectItem value="sick">Sick Leave</SelectItem>
                                    <SelectItem value="personal">Personal</SelectItem>
                                    <SelectItem value="maternity">Maternity</SelectItem>
                                    <SelectItem value="paternity">Paternity</SelectItem>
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

                {/* Leave Requests Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Leave Requests</CardTitle>
                        <CardDescription>{leaveRequests?.meta?.total || 0} total requests found</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {(leaveRequests?.data?.length || 0) === 0 ? (
                            <div className="py-8 text-center">
                                <Calendar className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                                <h3 className="mb-2 text-lg font-medium">No leave requests found</h3>
                                <p className="text-muted-foreground">No leave requests match your current filters.</p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Team Member</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Period</TableHead>
                                        <TableHead>Days</TableHead>
                                        <TableHead>Reason</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Requested</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(leaveRequests?.data || []).map((request) => (
                                        <TableRow key={request.id}>
                                            <TableCell>
                                                <div className="font-medium">{request.user.name}</div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getTypeColor(request.type)}>{request.type}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm">
                                                    <div>{formatDate(request.start_date)}</div>
                                                    <div className="text-muted-foreground">to {formatDate(request.end_date)}</div>
                                                </div>
                                            </TableCell>
                                            <TableCell>{calculateDays(request.start_date, request.end_date)} days</TableCell>
                                            <TableCell>
                                                <div className="max-w-xs truncate">{request.reason || '-'}</div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                                            </TableCell>
                                            <TableCell>{formatDate(request.created_at)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/hr/project-manager/leave-requests/${request.id}`}>
                                                        <Button variant="ghost" size="sm">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    {request.status === 'pending' && (
                                                        <>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleApprove(request.id)}
                                                                className="text-green-600 hover:text-green-700"
                                                            >
                                                                <Check className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleReject(request.id)}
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
