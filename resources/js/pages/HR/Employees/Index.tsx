import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { Eye, Mail, Phone, Search, UserPlus } from 'lucide-react';
import { useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    employee_id?: string;
    job_title?: string;
    department?: string;
    phone?: string;
    hire_date?: string;
    date_of_birth?: string;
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
    employees: User[];
}

export default function EmployeesIndex({ organization, employees }: Props) {
    const [searchTerm, setSearchTerm] = useState('');

    const employeesList = employees || [];
    const filteredEmployees = employeesList.filter(employee =>
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.employee_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.job_title?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getYearsOfService = (hireDate: string) => {
        const hire = new Date(hireDate);
        const today = new Date();
        const years = today.getFullYear() - hire.getFullYear();
        const monthDiff = today.getMonth() - hire.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < hire.getDate())) {
            return years - 1;
        }
        return years;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <AppLayout>
            <Head title="Employee Directory" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Employee Directory</h1>
                        <p className="text-muted-foreground">Manage your organization's employees and their information</p>
                    </div>
                    <Button asChild>
                        <Link href={`/organizations/${organization.slug}/invitations/create`}>
                            <UserPlus className="mr-2 h-4 w-4" />
                            Invite Employee
                        </Link>
                    </Button>
                </div>

                {/* Search and Stats */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{employeesList.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Employees</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{employeesList.filter((emp) => emp.is_active).length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Departments</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{new Set(employeesList.map((emp) => emp.department).filter(Boolean)).size}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">New This Month</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {
                                    employeesList.filter((emp) => {
                                        if (!emp.hire_date) return false;
                                        const hireDate = new Date(emp.hire_date);
                                        const now = new Date();
                                        return hireDate.getMonth() === now.getMonth() && hireDate.getFullYear() === now.getFullYear();
                                    }).length
                                }
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Search */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center space-x-2">
                            <Search className="h-4 w-4" />
                            <Input
                                placeholder="Search employees by name, email, ID, department, or job title..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="max-w-sm"
                            />
                        </div>
                    </CardHeader>
                </Card>

                {/* Employee Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Employees ({filteredEmployees.length})</CardTitle>
                        <CardDescription>View and manage employee information</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Job Title</TableHead>
                                    <TableHead>Department</TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead>Years of Service</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredEmployees.map((employee) => (
                                    <TableRow key={employee.id}>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{employee.name}</div>
                                                <div className="text-sm text-muted-foreground">ID: {employee.employee_id || 'N/A'}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">{employee.job_title || 'Not specified'}</div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{employee.department || 'Not assigned'}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <div className="flex items-center text-sm">
                                                    <Mail className="mr-1 h-3 w-3" />
                                                    {employee.email}
                                                </div>
                                                {employee.phone && (
                                                    <div className="flex items-center text-sm text-muted-foreground">
                                                        <Phone className="mr-1 h-3 w-3" />
                                                        {employee.phone}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                {employee.hire_date ? (
                                                    <>
                                                        {getYearsOfService(employee.hire_date)} years
                                                        <div className="text-xs text-muted-foreground">Since {formatDate(employee.hire_date)}</div>
                                                    </>
                                                ) : (
                                                    'Not specified'
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={employee.is_active ? 'default' : 'secondary'}>
                                                {employee.is_active ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={`/hr/employees/${employee.id}`}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        {filteredEmployees.length === 0 && (
                            <div className="py-8 text-center">
                                <p className="text-muted-foreground">
                                    {searchTerm ? 'No employees found matching your search.' : 'No employees found.'}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
