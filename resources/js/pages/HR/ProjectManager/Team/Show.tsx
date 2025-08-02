import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, Clock, Mail, Phone, User } from 'lucide-react';

interface TeamMember {
    id: number;
    name: string;
    email: string;
    employee_id?: string;
    job_title?: string;
    department?: string;
    phone?: string;
    hire_date?: string;
}

interface Project {
    id: number;
    name: string;
    description?: string;
}

interface TimeEntry {
    id: number;
    date: string;
    hours: number;
    description: string;
    status: string;
    project: {
        id: number;
        name: string;
    };
}

interface LeaveRequest {
    id: number;
    type: string;
    start_date: string;
    end_date: string;
    status: string;
    reason?: string;
    created_at: string;
}

interface Props {
    teamMember: TeamMember;
    managedProjects: Project[];
    recentTimeEntries: TimeEntry[];
    recentLeaveRequests: LeaveRequest[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Project Management', href: '/hr/project-manager/team' },
    { title: 'My Team', href: '/hr/project-manager/team' },
];

export default function Show({ teamMember, managedProjects, recentTimeEntries, recentLeaveRequests }: Props) {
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
            <Head title={`${teamMember.name} - Team Member Details`} />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/hr/project-manager/team">
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Team
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">{teamMember.name}</h1>
                        <p className="text-muted-foreground">Team Member Details</p>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Team Member Information */}
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Personal Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                                    <p className="font-medium">{teamMember.name}</p>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <p className="text-sm">{teamMember.email}</p>
                                    </div>
                                </div>

                                {teamMember.phone && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Phone</label>
                                        <div className="flex items-center gap-2">
                                            <Phone className="h-4 w-4 text-muted-foreground" />
                                            <p className="text-sm">{teamMember.phone}</p>
                                        </div>
                                    </div>
                                )}

                                {teamMember.employee_id && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Employee ID</label>
                                        <p className="font-medium">{teamMember.employee_id}</p>
                                    </div>
                                )}

                                {teamMember.job_title && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Job Title</label>
                                        <p className="font-medium">{teamMember.job_title}</p>
                                    </div>
                                )}

                                {teamMember.department && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Department</label>
                                        <p className="font-medium">{teamMember.department}</p>
                                    </div>
                                )}

                                {teamMember.hire_date && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Hire Date</label>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                            <p className="text-sm">{formatDate(teamMember.hire_date)}</p>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Projects</label>
                                    <div className="mt-1 space-y-1">
                                        {managedProjects.map((project) => (
                                            <div key={project.id} className="rounded-md bg-primary/10 px-2 py-1">
                                                <p className="text-sm font-medium text-primary">{project.name}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Activity Overview */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Recent Time Entries */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            <Clock className="h-5 w-5" />
                                            Recent Time Entries
                                        </CardTitle>
                                        <CardDescription>Latest time tracking activity</CardDescription>
                                    </div>
                                    <Link href="/hr/project-manager/time-entries">
                                        <Button variant="outline" size="sm">
                                            View All
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {recentTimeEntries.length === 0 ? (
                                    <div className="py-8 text-center">
                                        <Clock className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                                        <p className="text-muted-foreground">No time entries found</p>
                                    </div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Project</TableHead>
                                                <TableHead>Hours</TableHead>
                                                <TableHead>Status</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {recentTimeEntries.map((entry) => (
                                                <TableRow key={entry.id}>
                                                    <TableCell>{formatDate(entry.date)}</TableCell>
                                                    <TableCell>{entry.project.name}</TableCell>
                                                    <TableCell>{entry.hours}h</TableCell>
                                                    <TableCell>
                                                        <Badge className={getStatusColor(entry.status)}>{entry.status}</Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                            </CardContent>
                        </Card>

                        {/* Recent Leave Requests */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            <Calendar className="h-5 w-5" />
                                            Recent Leave Requests
                                        </CardTitle>
                                        <CardDescription>Latest leave request activity</CardDescription>
                                    </div>
                                    <Link href="/hr/project-manager/leave-requests">
                                        <Button variant="outline" size="sm">
                                            View All
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {recentLeaveRequests.length === 0 ? (
                                    <div className="py-8 text-center">
                                        <Calendar className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                                        <p className="text-muted-foreground">No leave requests found</p>
                                    </div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Period</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Requested</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {recentLeaveRequests.map((request) => (
                                                <TableRow key={request.id}>
                                                    <TableCell className="capitalize">{request.type}</TableCell>
                                                    <TableCell>
                                                        {formatDate(request.start_date)} - {formatDate(request.end_date)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                                                    </TableCell>
                                                    <TableCell>{formatDate(request.created_at)}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
