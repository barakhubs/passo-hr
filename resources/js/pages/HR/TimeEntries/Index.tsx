import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { Clock, Eye, Filter, Play, Plus, Search, Square, Timer } from 'lucide-react';
import { useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    department?: string;
}

interface TimeEntry {
    id: number;
    description?: string;
    start_time: string;
    end_time?: string;
    hours: number;
    date: string;
    project?: string;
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
    organization: Organization;
    timeEntries: TimeEntry[];
    canManageTime: boolean;
    activeTimeEntry?: TimeEntry;
}

export default function TimeEntriesIndex({ timeEntries, activeTimeEntry }: Props) {
    const [searchTerm, setSearchTerm] = useState('');
    const [projectFilter, setProjectFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    const filteredEntries = timeEntries.filter((entry) => {
        const matchesSearch =
            entry.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            entry.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            entry.project?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesProject = projectFilter === 'all' || entry.project === projectFilter;

        const isActive = !entry.end_time;
        let matchesStatus = true;
        if (statusFilter === 'active') {
            matchesStatus = isActive;
        } else if (statusFilter === 'completed') {
            matchesStatus = !isActive;
        } else if (statusFilter === 'billable') {
            matchesStatus = entry.is_billable;
        }

        return matchesSearch && matchesProject && matchesStatus;
    });

    const handleStartTimer = () => {
        router.post('/hr/time-entries/start');
    };

    const handleStopTimer = (entryId: number) => {
        router.post(`/hr/time-entries/${entryId}/stop`);
    };

    const formatTime = (hours: number) => {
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
        return entries.reduce((total, entry) => total + entry.hours, 0);
    };

    const projects = [...new Set(timeEntries.map((entry) => entry.project).filter(Boolean))];
    const activeEntries = timeEntries.filter((entry) => !entry.end_time);
    const billableEntries = timeEntries.filter((entry) => entry.is_billable);
    const totalHours = calculateTotalHours(timeEntries);
    const totalBillableHours = calculateTotalHours(billableEntries);

    return (
        <AppLayout>
            <Head title="Time Tracking" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Time Tracking</h1>
                        <p className="text-muted-foreground">Track time spent on projects and tasks</p>
                    </div>
                    <div className="flex space-x-2">
                        {activeTimeEntry ? (
                            <Button variant="destructive" onClick={() => handleStopTimer(activeTimeEntry.id)}>
                                <Square className="mr-2 h-4 w-4" />
                                Stop Timer
                            </Button>
                        ) : (
                            <Button onClick={handleStartTimer}>
                                <Play className="mr-2 h-4 w-4" />
                                Start Timer
                            </Button>
                        )}
                        <Button variant="outline" asChild>
                            <Link href="/hr/time-entries/create">
                                <Plus className="mr-2 h-4 w-4" />
                                Manual Entry
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Active Timer Alert */}
                {activeTimeEntry && (
                    <Card className="border-green-200 bg-green-50">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center space-x-2">
                                        <Timer className="h-5 w-5 animate-pulse text-green-600" />
                                        <span className="font-medium text-green-800">Timer Running</span>
                                    </div>
                                    <div className="text-sm text-green-700">Started: {formatDateTime(activeTimeEntry.start_time)}</div>
                                    {activeTimeEntry.project && <Badge variant="secondary">{activeTimeEntry.project}</Badge>}
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleStopTimer(activeTimeEntry.id)}
                                    className="border-green-300 text-green-700 hover:bg-green-100"
                                >
                                    <Square className="mr-2 h-4 w-4" />
                                    Stop
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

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
                            <CardTitle className="text-sm font-medium">Active Timers</CardTitle>
                            <Timer className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{activeEntries.length}</div>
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
                                <Select value={projectFilter} onValueChange={setProjectFilter}>
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Projects</SelectItem>
                                        {projects.map((project) => (
                                            <SelectItem key={project} value={project!}>
                                                {project}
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
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="billable">Billable</SelectItem>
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
                                    <TableHead>Employee</TableHead>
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
                                            <div>
                                                <div className="font-medium">{entry.user.name}</div>
                                                <div className="text-sm text-muted-foreground">{entry.user.department || 'No department'}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm">{formatDate(entry.date)}</span>
                                        </TableCell>
                                        <TableCell>
                                            {entry.project ? (
                                                <Badge variant="outline">{entry.project}</Badge>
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
                                                {entry.end_time ? (
                                                    <div className="text-muted-foreground">to {formatDateTime(entry.end_time)}</div>
                                                ) : (
                                                    <div className="font-medium text-green-600">Running</div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <span className="font-medium">{formatTime(entry.hours)}</span>
                                                {entry.is_billable && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        Billable
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-1">
                                                {!entry.end_time && (
                                                    <Badge className="bg-green-100 text-green-800">
                                                        <Timer className="mr-1 h-3 w-3" />
                                                        Active
                                                    </Badge>
                                                )}
                                                {entry.end_time && <Badge variant="outline">Completed</Badge>}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={`/hr/time-entries/${entry.id}`}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                {!entry.end_time && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleStopTimer(entry.id)}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        <Square className="h-4 w-4" />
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
                                    {searchTerm || projectFilter !== 'all' || statusFilter !== 'all'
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
