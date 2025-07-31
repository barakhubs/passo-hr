import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Calendar, Save } from 'lucide-react';

export default function LeaveRequestCreate() {
    const { data, setData, post, processing } = useForm({
        type: '',
        start_date: '',
        end_date: '',
        reason: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/hr/leave-requests');
    };

    const leaveTypes = ['Annual Leave', 'Sick Leave', 'Personal Leave', 'Maternity Leave', 'Paternity Leave', 'Emergency Leave'];

    const calculateDays = () => {
        if (!data.start_date || !data.end_date) return 0;

        const start = new Date(data.start_date);
        const end = new Date(data.end_date);

        if (end < start) return 0;

        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        return diffDays;
    };

    return (
        <AppLayout>
            <Head title="New Leave Request" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/hr/leave-requests">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Leave Requests
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">New Leave Request</h1>
                            <p className="text-muted-foreground">Submit a new leave request for approval</p>
                        </div>
                    </div>
                </div>

                <div className="max-w-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Calendar className="h-5 w-5" />
                                    <span>Leave Request Details</span>
                                </CardTitle>
                                <CardDescription>Fill out the details for your leave request</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Leave Type */}
                                <div className="space-y-2">
                                    <Label htmlFor="type">Leave Type</Label>
                                    <Select value={data.type} onValueChange={(value) => setData('type', value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select leave type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {leaveTypes.map((type) => (
                                                <SelectItem key={type} value={type}>
                                                    {type}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Date Range */}
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="start_date">Start Date</Label>
                                        <Input
                                            id="start_date"
                                            type="date"
                                            value={data.start_date}
                                            onChange={(e) => setData('start_date', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="end_date">End Date</Label>
                                        <Input
                                            id="end_date"
                                            type="date"
                                            value={data.end_date}
                                            onChange={(e) => setData('end_date', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Days Calculation */}
                                {data.start_date && data.end_date && (
                                    <div className="rounded-lg bg-blue-50 p-4">
                                        <div className="text-sm text-blue-700">
                                            <strong>Total Days Requested:</strong> {calculateDays()} days
                                        </div>
                                    </div>
                                )}

                                {/* Reason */}
                                <div className="space-y-2">
                                    <Label htmlFor="reason">Reason (Optional)</Label>
                                    <Textarea
                                        id="reason"
                                        placeholder="Provide additional details about your leave request..."
                                        value={data.reason}
                                        onChange={(e) => setData('reason', e.target.value)}
                                        rows={4}
                                    />
                                    <p className="text-sm text-muted-foreground">
                                        Provide any additional context that might help with the approval process.
                                    </p>
                                </div>

                                {/* Guidelines */}
                                <div className="rounded-lg bg-gray-50 p-4">
                                    <h4 className="mb-2 font-medium text-gray-900">Leave Request Guidelines</h4>
                                    <ul className="space-y-1 text-sm text-gray-600">
                                        <li>• Submit requests at least 2 weeks in advance when possible</li>
                                        <li>• Emergency leave can be submitted with less notice</li>
                                        <li>• Your manager will review and respond within 3 business days</li>
                                        <li>• Check your leave balance before submitting</li>
                                    </ul>
                                </div>

                                <div className="flex justify-end space-x-4">
                                    <Button variant="outline" asChild>
                                        <Link href="/hr/leave-requests">Cancel</Link>
                                    </Button>
                                    <Button type="submit" disabled={processing || !data.type || !data.start_date || !data.end_date}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Submitting...' : 'Submit Request'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
