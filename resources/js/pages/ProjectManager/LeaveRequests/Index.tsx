import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Calendar, CheckCircle, Filter, Search, XCircle } from 'lucide-react';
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
    users?: User[];
}

interface LeaveRequest {
    id: number;
    type: string;
    start_date: string;
    end_date: string;
    days_requested: number;
    reason?: string;
    status: string;
    reviewed_by?: number;
    reviewed_at?: string;
    review_notes?: string;
    created_at: string;
    user: User;
    reviewer?: {
        id: number;
        name: string;
    };
    can_approve: boolean;
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    organization: Organization;
    leaveRequests: LeaveRequest[];
    managedProjects: Project[];
    projectUsers: User[];
    leaveTypes: Record<string, string>;
    filters: {
        status?: string;
        project_id?: string;
    };
    canManageLeave: boolean;
}

export default function ProjectManagerLeaveRequestsIndex({ leaveRequests, managedProjects, leaveTypes, filters }: Props) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [projectFilter, setProjectFilter] = useState(filters.project_id || 'all');

    const filteredRequests = leaveRequests.filter((request) => {
        const matchesSearch =
            request.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            request.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            request.reason?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || request.status === statusFilter;

        // For project filter, we need to check if the user is in the selected project
        const matchesProject =
            projectFilter === 'all' || managedProjects.find((p) => p.id.toString() === projectFilter)?.users?.some((u) => u.id === request.user.id);

        return matchesSearch && matchesStatus && matchesProject;
    });

    const handleApprove = (requestId: number, notes?: string) => {
        router.post(
            `/hr/project-manager/leave-requests/${requestId}/approve`,
            {
                review_notes: notes || 'Approved by project manager',
            },
            {
                preserveScroll: true,
            },
        );
    };

    const handleReject = (requestId: number, notes: string) => {
        router.post(
            `/hr/project-manager/leave-requests/${requestId}/reject`,
            {
                review_notes: notes,
            },
            {
                preserveScroll: true,
            },
        );
    };

    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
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

    const getLeaveTypeColor = (type: string) => {
        const colors = {
            vacation: 'bg-blue-100 text-blue-800',
            sick: 'bg-red-100 text-red-800',
            personal: 'bg-green-100 text-green-800',
            maternity: 'bg-purple-100 text-purple-800',
            paternity: 'bg-purple-100 text-purple-800',
            bereavement: 'bg-gray-100 text-gray-800',
            other: 'bg-yellow-100 text-yellow-800',
        };
        return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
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

    const pendingRequests = leaveRequests.filter((request) => request.status === 'pending');
    const approvedRequests = leaveRequests.filter((request) => request.status === 'approved');
    const totalDaysRequested = leaveRequests
        .filter((request) => request.status === 'approved')
        .reduce((total, request) => total + request.days_requested, 0);

    return (
        <AppLayout>
            <Head title="Project Manager - Leave Requests" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Leave Requests Management</h1>
                        <p className="text-muted-foreground">Manage leave requests for your project team members</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{leaveRequests.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
                            <Calendar className="h-4 w-4 text-orange-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">{pendingRequests.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Approved</CardTitle>
                            <Calendar className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{approvedRequests.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Days Approved</CardTitle>
                            <Calendar className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{totalDaysRequested}</div>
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
                                    placeholder="Search by employee, type, or reason..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="max-w-sm"
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <Filter className="h-4 w-4" />
                                <Select value={projectFilter} onValueChange={setProjectFilter}>
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Projects</SelectItem>
                                        {managedProjects.map((project) => (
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
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="approved">Approved</SelectItem>
                                        <SelectItem value="rejected">Rejected</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* Leave Requests Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Leave Requests ({filteredRequests.length})</CardTitle>
                        <CardDescription>Review and approve leave requests from your project team members</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Period</TableHead>
                                    <TableHead>Days</TableHead>
                                    <TableHead>Reason</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Submitted</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRequests.map((request) => (
                                    <TableRow key={request.id}>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{request.user.name}</div>
                                                <div className="text-sm text-muted-foreground">{request.user.email}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getLeaveTypeColor(request.type)}`}
                                            >
                                                {leaveTypes[request.type] || request.type}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                <div>{formatDate(request.start_date)}</div>
                                                <div className="text-muted-foreground">to {formatDate(request.end_date)}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-medium">{request.days_requested}</span>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm">{request.reason || 'No reason provided'}</span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(request.status)}>{request.status}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm">{formatDateTime(request.created_at)}</span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                {request.can_approve && request.status === 'pending' && (
                                                    <>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleApprove(request.id)}
                                                            className="text-green-600 hover:text-green-700"
                                                        >
                                                            <CheckCircle className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => {
                                                                const reason = prompt('Please provide a reason for rejection:');
                                                                if (reason) handleReject(request.id, reason);
                                                            }}
                                                            className="text-red-600 hover:text-red-700"
                                                        >
                                                            <XCircle className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                )}
                                                {request.status !== 'pending' && request.reviewer && (
                                                    <div className="text-xs text-muted-foreground">
                                                        Reviewed by {request.reviewer.name}
                                                        {request.review_notes && <div className="mt-1 text-xs">"{request.review_notes}"</div>}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        {filteredRequests.length === 0 && (
                            <div className="py-8 text-center">
                                <p className="text-muted-foreground">
                                    {searchTerm || statusFilter !== 'all' || projectFilter !== 'all'
                                        ? 'No leave requests found matching your filters.'
                                        : 'No leave requests found for your managed projects.'}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
