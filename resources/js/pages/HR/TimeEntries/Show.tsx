import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Clock, Edit, MapPin, User } from 'lucide-react';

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
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    timeEntry: TimeEntry;
    organization: Organization;
    canEdit: boolean;
    canDelete: boolean;
    canChangeStatus: boolean;
    statuses: Record<string, string>;
}

export default function TimeEntryShow({ timeEntry, canEdit, canDelete, canChangeStatus, statuses }: Props) {
    const handleUpdateStatus = (status: string) => {
        router.patch(
            `/hr/time-entries/${timeEntry.id}/status`,
            { status },
            {
                preserveScroll: true,
                onSuccess: () => {
                    // Optional: Show success message
                },
            },
        );
    };

    const handleDeleteEntry = () => {
        if (confirm('Are you sure you want to delete this time entry?')) {
            router.delete(`/hr/time-entries/${timeEntry.id}`, {
                onSuccess: () => {
                    router.visit('/hr/time-entries');
                },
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
        if (isNaN(hours) || hours === null || hours === undefined) {
            return '0h 0m';
        }

        const wholeHours = Math.floor(hours);
        const minutes = Math.round((hours - wholeHours) * 60);
        return `${wholeHours}h ${minutes}m`;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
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

    const calculateEntryHours = (): number => {
        if (timeEntry.duration_hours && !isNaN(timeEntry.duration_hours)) {
            return timeEntry.duration_hours;
        } else if (timeEntry.hours && !isNaN(timeEntry.hours)) {
            return timeEntry.hours;
        } else if (timeEntry.duration_minutes && !isNaN(timeEntry.duration_minutes)) {
            return timeEntry.duration_minutes / 60;
        } else if (timeEntry.start_time && timeEntry.end_time) {
            const start = new Date(timeEntry.start_time);
            const end = new Date(timeEntry.end_time);
            const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            return isNaN(hours) ? 0 : hours;
        }
        return 0;
    };

    return (
        <AppLayout>
            <Head title={`Time Entry Details - ${timeEntry.user.name}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/hr/time-entries">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Time Tracking
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Time Entry Details</h1>
                            <p className="text-muted-foreground">View detailed information about this time entry</p>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        {canEdit && (
                            <Button variant="outline" asChild>
                                <Link href={`/hr/time-entries/${timeEntry.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </Button>
                        )}
                        {canDelete && (
                            <Button variant="destructive" onClick={handleDeleteEntry}>
                                Delete
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Main Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Clock className="h-5 w-5" />
                                <span>Time Entry Information</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">{timeEntry.user.name}</p>
                                    <p className="text-sm text-muted-foreground">{timeEntry.user.email}</p>
                                    {timeEntry.user.department && <p className="text-sm text-muted-foreground">{timeEntry.user.department}</p>}
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">{formatDate(timeEntry.date)}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {formatDateTime(timeEntry.start_time)}
                                        {timeEntry.end_time && ` - ${formatDateTime(timeEntry.end_time)}`}
                                    </p>
                                </div>
                            </div>

                            {timeEntry.project && (
                                <div className="flex items-center space-x-3">
                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <Badge variant="outline" style={{ backgroundColor: timeEntry.project.color }}>
                                            {timeEntry.project.name}
                                        </Badge>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4 pt-4">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-blue-600">{formatTime(calculateEntryHours())}</p>
                                    <p className="text-sm text-muted-foreground">Total Hours</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-green-600">{timeEntry.is_billable ? 'Billable' : 'Non-billable'}</p>
                                    <p className="text-sm text-muted-foreground">Billing Status</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Status and Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Status & Management</CardTitle>
                            <CardDescription>Current status and available actions</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="text-sm font-medium">Current Status</label>
                                <div className="mt-1 flex items-center space-x-2">
                                    <Badge variant={getStatusBadgeVariant(timeEntry.status)}>{statuses[timeEntry.status] || timeEntry.status}</Badge>
                                </div>
                            </div>

                            {canChangeStatus && (
                                <div>
                                    <label className="text-sm font-medium">Change Status</label>
                                    <Select value={timeEntry.status} onValueChange={handleUpdateStatus}>
                                        <SelectTrigger className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(statuses).map(([key, label]) => (
                                                <SelectItem key={key} value={key}>
                                                    {label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            <div className="pt-4">
                                <label className="text-sm font-medium">Created</label>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {new Date(timeEntry.created_at).toLocaleString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Description */}
                {timeEntry.description && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Description</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="whitespace-pre-wrap text-gray-700">{timeEntry.description}</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
