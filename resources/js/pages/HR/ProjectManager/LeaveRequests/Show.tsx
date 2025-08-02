import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Check, User, X } from 'lucide-react';

interface LeaveRequest {
    id: number;
    type: string;
    start_date: string;
    end_date: string;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected';
    rejection_reason?: string;
    created_at: string;
    approved_at?: string;
    user: {
        id: number;
        name: string;
        email: string;
    };
    approvedBy?: {
        id: number;
        name: string;
    };
}

interface Props {
    leaveRequest: LeaveRequest;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Project Management', href: '/hr/project-manager/team' },
    { title: 'Team Leave Requests', href: '/hr/project-manager/leave-requests' },
];

export default function Show({ leaveRequest }: Props) {
    const handleApprove = () => {
        router.post(
            `/hr/project-manager/leave-requests/${leaveRequest.id}/approve`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const handleReject = () => {
        const reason = prompt('Reason for rejection (optional):');
        router.post(
            `/hr/project-manager/leave-requests/${leaveRequest.id}/reject`,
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

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    const calculateDays = () => {
        const start = new Date(leaveRequest.start_date);
        const end = new Date(leaveRequest.end_date);
        const timeDiff = end.getTime() - start.getTime();
        return Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Leave Request Details - Project Manager" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/hr/project-manager/leave-requests">
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Leave Requests
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">Leave Request Details</h1>
                            <p className="text-muted-foreground">Review and manage leave request submission</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    {leaveRequest.status === 'pending' && (
                        <div className="flex gap-2">
                            <Button onClick={handleApprove} className="bg-green-600 hover:bg-green-700">
                                <Check className="mr-2 h-4 w-4" />
                                Approve
                            </Button>
                            <Button onClick={handleReject} variant="destructive">
                                <X className="mr-2 h-4 w-4" />
                                Reject
                            </Button>
                        </div>
                    )}
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Leave Request Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Leave Request Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Type</label>
                                    <div className="mt-1">
                                        <Badge className={getTypeColor(leaveRequest.type)}>{leaveRequest.type}</Badge>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Duration</label>
                                    <p className="font-medium">{calculateDays()} days</p>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Start Date</label>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <p className="font-medium">{formatDate(leaveRequest.start_date)}</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">End Date</label>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <p className="font-medium">{formatDate(leaveRequest.end_date)}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Reason</label>
                                <p className="text-sm">{leaveRequest.reason || 'No reason provided'}</p>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Status</label>
                                <div className="mt-1">
                                    <Badge className={getStatusColor(leaveRequest.status)}>{leaveRequest.status}</Badge>
                                </div>
                            </div>

                            {leaveRequest.rejection_reason && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Rejection Reason</label>
                                    <p className="text-sm text-red-600">{leaveRequest.rejection_reason}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Employee Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Employee Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Name</label>
                                <p className="font-medium">{leaveRequest.user.name}</p>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Email</label>
                                <p className="text-sm">{leaveRequest.user.email}</p>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Submitted</label>
                                <p className="text-sm">{formatDateTime(leaveRequest.created_at)}</p>
                            </div>

                            {leaveRequest.approved_at && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        {leaveRequest.status === 'approved' ? 'Approved' : 'Processed'}
                                    </label>
                                    <p className="text-sm">{formatDateTime(leaveRequest.approved_at)}</p>
                                </div>
                            )}

                            {leaveRequest.approvedBy && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        {leaveRequest.status === 'approved' ? 'Approved by' : 'Processed by'}
                                    </label>
                                    <p className="text-sm">{leaveRequest.approvedBy.name}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
