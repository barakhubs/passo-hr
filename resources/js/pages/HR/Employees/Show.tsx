import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Calendar, Edit, Mail, MapPin, Phone, Save, User } from 'lucide-react';

interface User {
    id: number;
    name: string;
    email: string;
    employee_id?: string;
    job_title?: string;
    department?: string;
    phone?: string;
    address?: string;
    hire_date?: string;
    date_of_birth?: string;
    emergency_contact_name?: string;
    emergency_contact_phone?: string;
    emergency_contact_relationship?: string;
    is_active: boolean;
    pivot?: {
        role: string;
    };
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    organization: Organization;
    employee: User;
    canEdit: boolean;
}

export default function EmployeeShow({ employee, canEdit }: Props) {
    const { data, setData, patch, processing } = useForm({
        name: employee.name || '',
        email: employee.email || '',
        employee_id: employee.employee_id || '',
        job_title: employee.job_title || '',
        department: employee.department || '',
        phone: employee.phone || '',
        address: employee.address || '',
        hire_date: employee.hire_date || '',
        date_of_birth: employee.date_of_birth || '',
        emergency_contact_name: employee.emergency_contact_name || '',
        emergency_contact_phone: employee.emergency_contact_phone || '',
        emergency_contact_relationship: employee.emergency_contact_relationship || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(`/hr/employees/${employee.id}`);
    };

    const getYearsOfService = () => {
        if (!employee.hire_date) return 'Not specified';
        const hire = new Date(employee.hire_date);
        const today = new Date();
        const years = today.getFullYear() - hire.getFullYear();
        const monthDiff = today.getMonth() - hire.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < hire.getDate())) {
            return years - 1;
        }
        return years;
    };

    const getAge = () => {
        if (!employee.date_of_birth) return 'Not specified';
        const birth = new Date(employee.date_of_birth);
        const today = new Date();
        const age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            return age - 1;
        }
        return age;
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'Not specified';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <AppLayout>
            <Head title={`${employee.name} - Employee Details`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/hr/employees">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Directory
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{employee.name}</h1>
                            <p className="text-muted-foreground">
                                {employee.job_title || 'Employee'} • {employee.department || 'No department'}
                            </p>
                        </div>
                    </div>
                    <Badge variant={employee.is_active ? 'default' : 'secondary'}>{employee.is_active ? 'Active' : 'Inactive'}</Badge>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {/* Quick Stats */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Years of Service</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{getYearsOfService()}</div>
                            <p className="text-xs text-muted-foreground">Since {formatDate(employee.hire_date)}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Age</CardTitle>
                            <User className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{getAge()}</div>
                            <p className="text-xs text-muted-foreground">Born {formatDate(employee.date_of_birth)}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Employee ID</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{employee.employee_id || 'N/A'}</div>
                            <p className="text-xs text-muted-foreground">Organization ID</p>
                        </CardContent>
                    </Card>
                </div>

                {canEdit ? (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Edit className="h-5 w-5" />
                                    <span>Edit Employee Information</span>
                                </CardTitle>
                                <CardDescription>Update employee details and contact information</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Basic Information */}
                                <div>
                                    <h3 className="mb-4 text-lg font-medium">Basic Information</h3>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Full Name</Label>
                                            <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="employee_id">Employee ID</Label>
                                            <Input
                                                id="employee_id"
                                                value={data.employee_id}
                                                onChange={(e) => setData('employee_id', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Phone</Label>
                                            <Input id="phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                {/* Job Information */}
                                <div>
                                    <h3 className="mb-4 text-lg font-medium">Job Information</h3>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="job_title">Job Title</Label>
                                            <Input id="job_title" value={data.job_title} onChange={(e) => setData('job_title', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="department">Department</Label>
                                            <Input id="department" value={data.department} onChange={(e) => setData('department', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="hire_date">Hire Date</Label>
                                            <Input
                                                id="hire_date"
                                                type="date"
                                                value={data.hire_date}
                                                onChange={(e) => setData('hire_date', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="date_of_birth">Date of Birth</Label>
                                            <Input
                                                id="date_of_birth"
                                                type="date"
                                                value={data.date_of_birth}
                                                onChange={(e) => setData('date_of_birth', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                {/* Address */}
                                <div>
                                    <h3 className="mb-4 text-lg font-medium">Address</h3>
                                    <div className="space-y-2">
                                        <Label htmlFor="address">Full Address</Label>
                                        <Textarea id="address" value={data.address} onChange={(e) => setData('address', e.target.value)} rows={3} />
                                    </div>
                                </div>

                                <Separator />

                                {/* Emergency Contact */}
                                <div>
                                    <h3 className="mb-4 text-lg font-medium">Emergency Contact</h3>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="emergency_contact_name">Contact Name</Label>
                                            <Input
                                                id="emergency_contact_name"
                                                value={data.emergency_contact_name}
                                                onChange={(e) => setData('emergency_contact_name', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="emergency_contact_phone">Contact Phone</Label>
                                            <Input
                                                id="emergency_contact_phone"
                                                value={data.emergency_contact_phone}
                                                onChange={(e) => setData('emergency_contact_phone', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <Label htmlFor="emergency_contact_relationship">Relationship</Label>
                                            <Input
                                                id="emergency_contact_relationship"
                                                value={data.emergency_contact_relationship}
                                                onChange={(e) => setData('emergency_contact_relationship', e.target.value)}
                                                placeholder="e.g., Spouse, Parent, Sibling"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <Button type="submit" disabled={processing}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Contact Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Mail className="h-5 w-5" />
                                    <span>Contact Information</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-3">
                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                    <span>{employee.email}</span>
                                </div>
                                {employee.phone && (
                                    <div className="flex items-center space-x-3">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <span>{employee.phone}</span>
                                    </div>
                                )}
                                {employee.address && (
                                    <div className="flex items-start space-x-3">
                                        <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">{employee.address}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Emergency Contact */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Emergency Contact</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {employee.emergency_contact_name ? (
                                    <>
                                        <div>
                                            <span className="font-medium">{employee.emergency_contact_name}</span>
                                            {employee.emergency_contact_relationship && (
                                                <span className="ml-2 text-sm text-muted-foreground">
                                                    ({employee.emergency_contact_relationship})
                                                </span>
                                            )}
                                        </div>
                                        {employee.emergency_contact_phone && (
                                            <div className="flex items-center space-x-3">
                                                <Phone className="h-4 w-4 text-muted-foreground" />
                                                <span>{employee.emergency_contact_phone}</span>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <p className="text-muted-foreground">No emergency contact information</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
