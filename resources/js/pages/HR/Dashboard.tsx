import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, Calendar, Clock, FileText, Gift, Users } from 'lucide-react';

interface HRStats {
    total_employees: number;
    pending_leave_requests: number;
    upcoming_birthdays: number;
    upcoming_anniversaries: number;
    active_time_entries: number;
    documents_expiring_soon: number;
}

interface User {
    id: number;
    name: string;
    email: string;
    job_title?: string;
    department?: string;
    date_of_birth?: string;
    hire_date?: string;
}

interface LeaveRequest {
    id: number;
    type: string;
    start_date: string;
    end_date: string;
    status: 'pending' | 'approved' | 'rejected';
    user: User;
    reviewer?: User;
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    organization: Organization;
    stats: HRStats;
    recentLeaveRequests: LeaveRequest[];
    upcomingBirthdays: User[];
    upcomingAnniversaries: User[];
}

export default function Dashboard({
    organization,
    stats,
    recentLeaveRequests,
    upcomingBirthdays,
    upcomingAnniversaries,
}: Props) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'rejected':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <AppLayout>
            <Head title="HR Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">HR Dashboard</h1>
                        <p className="text-gray-600">{organization.name}</p>
                    </div>
                    <div className="flex space-x-3">
                        <Button asChild>
                            <Link href={route('hr.leave-requests.create')}>New Leave Request</Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link href={route('hr.time-entries.index')}>Time Tracker</Link>
                        </Button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_employees}</div>
                            <p className="text-xs text-muted-foreground">Active team members</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Leave</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.pending_leave_requests}</div>
                            <p className="text-xs text-muted-foreground">Requests awaiting approval</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Timers</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.active_time_entries}</div>
                            <p className="text-xs text-muted-foreground">Currently running</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Upcoming Birthdays</CardTitle>
                            <Gift className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.upcoming_birthdays}</div>
                            <p className="text-xs text-muted-foreground">Next 30 days</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Work Anniversaries</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.upcoming_anniversaries}</div>
                            <p className="text-xs text-muted-foreground">Next 30 days</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Expiring Documents</CardTitle>
                            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.documents_expiring_soon}</div>
                            <p className="text-xs text-muted-foreground">Require attention</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Recent Leave Requests */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Recent Leave Requests</CardTitle>
                                <Button asChild variant="outline" size="sm">
                                    <Link href={route('hr.leave-requests.index')}>View All</Link>
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {recentLeaveRequests.length > 0 ? (
                                    recentLeaveRequests.map((request) => (
                                        <div key={request.id} className="flex items-center justify-between rounded-lg border p-3">
                                            <div>
                                                <p className="font-medium">{request.user.name}</p>
                                                <p className="text-sm text-gray-600">
                                                    {request.type} • {formatDate(request.start_date)} - {formatDate(request.end_date)}
                                                </p>
                                            </div>
                                            <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                                        </div>
                                    ))
                                ) : (
                                    <p className="py-4 text-center text-gray-500">No recent leave requests</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Upcoming Events */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Upcoming Events</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {upcomingBirthdays.map((employee) => (
                                    <div key={`birthday-${employee.id}`} className="flex items-center space-x-3">
                                        <Gift className="h-4 w-4 text-pink-500" />
                                        <div>
                                            <p className="font-medium">{employee.name}</p>
                                            <p className="text-sm text-gray-600">Birthday coming up</p>
                                        </div>
                                    </div>
                                ))}
                                {upcomingAnniversaries.map((employee) => (
                                    <div key={`anniversary-${employee.id}`} className="flex items-center space-x-3">
                                        <Calendar className="h-4 w-4 text-blue-500" />
                                        <div>
                                            <p className="font-medium">{employee.name}</p>
                                            <p className="text-sm text-gray-600">Work anniversary</p>
                                        </div>
                                    </div>
                                ))}
                                {upcomingBirthdays.length === 0 && upcomingAnniversaries.length === 0 && (
                                    <p className="py-4 text-center text-gray-500">No upcoming events</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Common HR tasks and shortcuts</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            <Button asChild variant="outline" className="h-20 flex-col">
                                <Link href={route('hr.employees.index')}>
                                    <Users className="mb-2 h-6 w-6" />
                                    Employee Directory
                                </Link>
                            </Button>
                            <Button asChild variant="outline" className="h-20 flex-col">
                                <Link href={route('hr.leave-requests.calendar')}>
                                    <Calendar className="mb-2 h-6 w-6" />
                                    Leave Calendar
                                </Link>
                            </Button>
                            <Button asChild variant="outline" className="h-20 flex-col">
                                <Link href={route('hr.documents.index')}>
                                    <FileText className="mb-2 h-6 w-6" />
                                    Documents
                                </Link>
                            </Button>
                            <Button asChild variant="outline" className="h-20 flex-col">
                                <Link href={route('hr.time-entries.index')}>
                                    <Clock className="mb-2 h-6 w-6" />
                                    Time Tracking
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
