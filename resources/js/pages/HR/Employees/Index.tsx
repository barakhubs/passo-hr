import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { ChevronDown, ChevronUp, Download, Eye, Filter, Mail, Phone, Search, UserPlus, X } from 'lucide-react';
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
    const [departmentFilter, setDepartmentFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [roleFilter, setRoleFilter] = useState('all');
    const [showFilters, setShowFilters] = useState(false);
    const [sortField, setSortField] = useState<string>('name');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

    const employeesList = employees || [];

    // Get unique values for filter options
    const departments = [...new Set(employeesList.map((emp) => emp.department).filter(Boolean))] as string[];
    const roles = [...new Set(employeesList.map((emp) => emp.pivot?.role).filter(Boolean))] as string[];

    const filteredEmployees = employeesList
        .filter((employee) => {
            // Search filter
            const matchesSearch =
                searchTerm === '' ||
                employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                employee.employee_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                employee.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                employee.job_title?.toLowerCase().includes(searchTerm.toLowerCase());

            // Department filter
            const matchesDepartment = departmentFilter === 'all' || employee.department === departmentFilter;

            // Status filter
            const matchesStatus =
                statusFilter === 'all' || (statusFilter === 'active' && employee.is_active) || (statusFilter === 'inactive' && !employee.is_active);

            // Role filter
            const matchesRole = roleFilter === 'all' || employee.pivot?.role === roleFilter;

            return matchesSearch && matchesDepartment && matchesStatus && matchesRole;
        })
        .sort((a, b) => {
            let aValue: string | number = '';
            let bValue: string | number = '';

            switch (sortField) {
                case 'name':
                    aValue = a.name.toLowerCase();
                    bValue = b.name.toLowerCase();
                    break;
                case 'department':
                    aValue = (a.department || '').toLowerCase();
                    bValue = (b.department || '').toLowerCase();
                    break;
                case 'job_title':
                    aValue = (a.job_title || '').toLowerCase();
                    bValue = (b.job_title || '').toLowerCase();
                    break;
                case 'hire_date':
                    aValue = a.hire_date ? new Date(a.hire_date).getTime() : 0;
                    bValue = b.hire_date ? new Date(b.hire_date).getTime() : 0;
                    break;
                case 'status':
                    aValue = a.is_active ? 1 : 0;
                    bValue = b.is_active ? 1 : 0;
                    break;
                default:
                    return 0;
            }

            if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });

    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const getSortIcon = (field: string) => {
        if (sortField !== field) return null;
        return sortDirection === 'asc' ? <ChevronUp className="ml-1 h-4 w-4" /> : <ChevronDown className="ml-1 h-4 w-4" />;
    };

    const clearFilters = () => {
        setSearchTerm('');
        setDepartmentFilter('all');
        setStatusFilter('all');
        setRoleFilter('all');
    };

    const hasActiveFilters = searchTerm !== '' || departmentFilter !== 'all' || statusFilter !== 'all' || roleFilter !== 'all';

    const exportToCSV = () => {
        const headers = ['Name', 'Email', 'Employee ID', 'Job Title', 'Department', 'Phone', 'Hire Date', 'Status'];
        const csvContent = [
            headers.join(','),
            ...filteredEmployees.map((emp) =>
                [
                    `"${emp.name}"`,
                    `"${emp.email}"`,
                    `"${emp.employee_id || ''}"`,
                    `"${emp.job_title || ''}"`,
                    `"${emp.department || ''}"`,
                    `"${emp.phone || ''}"`,
                    `"${emp.hire_date || ''}"`,
                    `"${emp.is_active ? 'Active' : 'Inactive'}"`,
                ].join(','),
            ),
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `employees-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
    };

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
            day: 'numeric',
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
                    <div className="flex items-center space-x-2">
                        <Button variant="outline" onClick={exportToCSV}>
                            <Download className="mr-2 h-4 w-4" />
                            Export CSV
                        </Button>
                        <Button asChild>
                            <Link href={`/organizations/${organization.slug}/invitations/create`}>
                                <UserPlus className="mr-2 h-4 w-4" />
                                Invite Employee
                            </Link>
                        </Button>
                    </div>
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

                {/* Search and Filters */}
                <Card>
                    <CardHeader>
                        <div className="flex flex-col space-y-4">
                            {/* Search Bar */}
                            <div className="flex items-center justify-between">
                                <div className="flex flex-1 items-center space-x-2">
                                    <Search className="h-4 w-4" />
                                    <Input
                                        placeholder="Search employees by name, email, ID, department, or job title..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="max-w-md"
                                    />
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
                                        <Filter className="mr-2 h-4 w-4" />
                                        Filters
                                        {hasActiveFilters && (
                                            <Badge variant="secondary" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                                                !
                                            </Badge>
                                        )}
                                    </Button>
                                    {hasActiveFilters && (
                                        <Button variant="ghost" size="sm" onClick={clearFilters}>
                                            <X className="mr-2 h-4 w-4" />
                                            Clear
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {/* Advanced Filters */}
                            {showFilters && (
                                <div className="grid gap-4 border-t pt-4 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="department-filter">Department</Label>
                                        <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Departments" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Departments</SelectItem>
                                                {departments.map((dept) => (
                                                    <SelectItem key={dept} value={dept}>
                                                        {dept}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="status-filter">Status</Label>
                                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Statuses" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Statuses</SelectItem>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="role-filter">Role</Label>
                                        <Select value={roleFilter} onValueChange={setRoleFilter}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Roles" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Roles</SelectItem>
                                                {roles.map((role) => (
                                                    <SelectItem key={role} value={role}>
                                                        {role.charAt(0).toUpperCase() + role.slice(1)}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            )}

                            {/* Results Summary */}
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                                <span>
                                    Showing {filteredEmployees.length} of {employeesList.length} employees
                                    {hasActiveFilters && ' (filtered)'}
                                </span>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* Employee Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Employee Directory</CardTitle>
                        <CardDescription>View and manage employee information</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleSort('name')}
                                            className="h-auto p-0 font-semibold hover:bg-transparent"
                                        >
                                            Employee
                                            {getSortIcon('name')}
                                        </Button>
                                    </TableHead>
                                    <TableHead>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleSort('job_title')}
                                            className="h-auto p-0 font-semibold hover:bg-transparent"
                                        >
                                            Job Title
                                            {getSortIcon('job_title')}
                                        </Button>
                                    </TableHead>
                                    <TableHead>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleSort('department')}
                                            className="h-auto p-0 font-semibold hover:bg-transparent"
                                        >
                                            Department
                                            {getSortIcon('department')}
                                        </Button>
                                    </TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleSort('hire_date')}
                                            className="h-auto p-0 font-semibold hover:bg-transparent"
                                        >
                                            Years of Service
                                            {getSortIcon('hire_date')}
                                        </Button>
                                    </TableHead>
                                    <TableHead>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleSort('status')}
                                            className="h-auto p-0 font-semibold hover:bg-transparent"
                                        >
                                            Status
                                            {getSortIcon('status')}
                                        </Button>
                                    </TableHead>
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
                                    {searchTerm || hasActiveFilters ? (
                                        <>
                                            No employees found matching your search or filters.
                                            <br />
                                            <Button variant="link" size="sm" onClick={clearFilters} className="mt-2">
                                                Clear all filters
                                            </Button>
                                        </>
                                    ) : (
                                        'No employees found.'
                                    )}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
