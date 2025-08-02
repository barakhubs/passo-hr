import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Check, Clock, User, X } from 'lucide-react';

interface TimeEntry {
    id: number;
    date: string;
    hours: number;
    description?: string;
    status: 'pending' | 'approved' | 'rejected';
    rejection_reason?: string;
    created_at: string;
    approved_at?: string;
    user: {
        id: number;
        name: string;
        email: string;
    };
    project: {
        id: number;
        name: string;
        description?: string;
    };
    approvedBy?: {
        id: number;
        name: string;
    };
}

interface Props {
    timeEntry: TimeEntry;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Project Management', href: '/hr/project-manager/team' },
    { title: 'Team Time Entries', href: '/hr/project-manager/time-entries' },
];

export default function Show({ timeEntry }: Props) {
    const handleApprove = () => {
        router.post(
            `/hr/project-manager/time-entries/${timeEntry.id}/approve`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const handleReject = () => {
        const reason = prompt('Reason for rejection (optional):');
        router.post(
            `/hr/project-manager/time-entries/${timeEntry.id}/reject`,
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

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Time Entry Details - Project Manager" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/hr/project-manager/time-entries">
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Time Entries
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">Time Entry Details</h1>
                            <p className="text-muted-foreground">Review and manage time entry submission</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    {timeEntry.status === 'pending' && (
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
                    {/* Time Entry Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Time Entry Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Date</label>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <p className="font-medium">{formatDate(timeEntry.date)}</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Hours</label>
                                    <p className="font-medium">{timeEntry.hours}h</p>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Project</label>
                                <p className="font-medium">{timeEntry.project.name}</p>
                                {timeEntry.project.description && <p className="text-sm text-muted-foreground">{timeEntry.project.description}</p>}
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Description</label>
                                <p className="text-sm">{timeEntry.description || 'No description provided'}</p>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Status</label>
                                <div className="mt-1">
                                    <Badge className={getStatusColor(timeEntry.status)}>{timeEntry.status}</Badge>
                                </div>
                            </div>

                            {timeEntry.rejection_reason && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Rejection Reason</label>
                                    <p className="text-sm text-red-600">{timeEntry.rejection_reason}</p>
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
                                <p className="font-medium">{timeEntry.user.name}</p>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Email</label>
                                <p className="text-sm">{timeEntry.user.email}</p>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Submitted</label>
                                <p className="text-sm">{formatDateTime(timeEntry.created_at)}</p>
                            </div>

                            {timeEntry.approved_at && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        {timeEntry.status === 'approved' ? 'Approved' : 'Processed'}
                                    </label>
                                    <p className="text-sm">{formatDateTime(timeEntry.approved_at)}</p>
                                </div>
                            )}

                            {timeEntry.approvedBy && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        {timeEntry.status === 'approved' ? 'Approved by' : 'Processed by'}
                                    </label>
                                    <p className="text-sm">{timeEntry.approvedBy.name}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
