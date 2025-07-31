import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { Calendar, Check, Clock, Eye, Filter, Plus, Search, X } from 'lucide-react';
import { useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    job_title?: string;
    department?: string;
}

interface LeaveRequest {
    id: number;
    type: string;
    start_date: string;
    end_date: string;
    days_requested: number;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected';
    created_at: string;
    user: User;
    reviewer?: User;
    reviewed_at?: string;
    reviewer_notes?: string;
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    organization: Organization;
    leaveRequests: LeaveRequest[];
    canManageLeave: boolean;
}

export default function LeaveRequestsIndex({ leaveRequests, canManageLeave }: Props) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');

    const filteredRequests = leaveRequests.filter((request) => {
        const matchesSearch =
            request.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            request.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            request.reason?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
        const matchesType = typeFilter === 'all' || request.type === typeFilter;

        return matchesSearch && matchesStatus && matchesType;
    });

    const pendingRequests = filteredRequests.filter((r) => r.status === 'pending');
    const approvedRequests = filteredRequests.filter((r) => r.status === 'approved');
    const rejectedRequests = filteredRequests.filter((r) => r.status === 'rejected');

    const handleApprove = (requestId: number) => {
        router.post(`/hr/leave-requests/${requestId}/approve`);
    };

    const handleReject = (requestId: number) => {
        router.post(`/hr/leave-requests/${requestId}/reject`);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'rejected':
                return 'bg-red-100 text-red-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getTypeColor = (type: string) => {
        const colors = {
            'Annual Leave': 'bg-blue-100 text-blue-800',
            'Sick Leave': 'bg-orange-100 text-orange-800',
            'Personal Leave': 'bg-purple-100 text-purple-800',
            'Maternity Leave': 'bg-pink-100 text-pink-800',
            'Paternity Leave': 'bg-cyan-100 text-cyan-800',
            'Emergency Leave': 'bg-red-100 text-red-800',
        };
        return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    const LeaveRequestTable = ({ requests }: { requests: LeaveRequest[] }) => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead>Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {requests.map((request) => (
                    <TableRow key={request.id}>
                        <TableCell>
                            <div>
                                <div className="font-medium">{request.user.name}</div>
                                <div className="text-sm text-muted-foreground">{request.user.department || 'No department'}</div>
                            </div>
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
                        <TableCell>
                            <span className="font-medium">{request.days_requested}</span>
                        </TableCell>
                        <TableCell>
                            <Badge className={getStatusColor(request.status)}>
                                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                            </Badge>
                        </TableCell>
                        <TableCell>
                            <div className="text-sm text-muted-foreground">{formatDate(request.created_at)}</div>
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center space-x-2">
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/hr/leave-requests/${request.id}`}>
                                        <Eye className="h-4 w-4" />
                                    </Link>
                                </Button>
                                {canManageLeave && request.status === 'pending' && (
                                    <>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleApprove(request.id)}
                                            className="text-green-600 hover:text-green-700"
                                        >
                                            <Check className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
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
    );

    return (
        <AppLayout>
            <Head title="Leave Requests" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Leave Requests</h1>
                        <p className="text-muted-foreground">Manage employee leave requests and approvals</p>
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" asChild>
                            <Link href="/hr/leave-requests/calendar">
                                <Calendar className="mr-2 h-4 w-4" />
                                Calendar View
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href="/hr/leave-requests/create">
                                <Plus className="mr-2 h-4 w-4" />
                                New Request
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{leaveRequests.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending</CardTitle>
                            <Clock className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">{pendingRequests.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Approved</CardTitle>
                            <Check className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{approvedRequests.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
                            <X className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{rejectedRequests.length}</div>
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
                                <Select value={typeFilter} onValueChange={setTypeFilter}>
                                    <SelectTrigger className="w-36">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="Annual Leave">Annual Leave</SelectItem>
                                        <SelectItem value="Sick Leave">Sick Leave</SelectItem>
                                        <SelectItem value="Personal Leave">Personal Leave</SelectItem>
                                        <SelectItem value="Maternity Leave">Maternity Leave</SelectItem>
                                        <SelectItem value="Paternity Leave">Paternity Leave</SelectItem>
                                        <SelectItem value="Emergency Leave">Emergency Leave</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* Requests Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Leave Requests ({filteredRequests.length})</CardTitle>
                        <CardDescription>View and manage employee leave requests</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            <div>
                                <h3 className="mb-4 text-lg font-medium">All Requests ({filteredRequests.length})</h3>
                                <LeaveRequestTable requests={filteredRequests} />
                            </div>
                        </div>

                        {filteredRequests.length === 0 && (
                            <div className="py-8 text-center">
                                <p className="text-muted-foreground">
                                    {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                                        ? 'No leave requests found matching your filters.'
                                        : 'No leave requests found.'}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
