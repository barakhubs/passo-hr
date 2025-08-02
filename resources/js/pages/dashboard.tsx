import { OrganizationAdminWarning } from '@/components/organization-admin-warning';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Building, Calendar, Clock, Crown, FileText, Mail, Phone, Plus, PlusCircle, Settings, User, Users } from 'lucide-react';

interface Organization {
    id: number;
    name: string;
    slug: string;
    description?: string;
    users_count: number;
    pending_invitations_count: number;
    trial_ends_at?: string;
    on_trial: boolean;
    has_active_subscription: boolean;
    is_owner: boolean;
    user_role: string;
}

interface Metrics {
    total_organizations: number;
    organizations_owned: number;
    total_team_members: number;
    pending_invitations: number;
}

interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    can_create_organization: boolean;
    // Employee fields that might be present
    phone?: string;
    employee_id?: string;
    job_title?: string;
    department?: string;
    hire_date?: string;
}

interface DashboardProps {
    organizations: Organization[];
    metrics: Metrics;
    user: User;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard({ organizations, metrics, user }: DashboardProps) {
    // Check if user is an admin in any organization
    const adminOrganizations = organizations.filter((org) => org.user_role === 'admin');
    const hasAdminRole = adminOrganizations.length > 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Welcome Section */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold">Welcome back, {user.name}!</h1>
                    <p className="text-muted-foreground">Here's an overview of your organizations and team activity.</p>
                </div>

                {/* Organization Admin Warning */}
                {hasAdminRole && <OrganizationAdminWarning userRole="admin" organizationCount={adminOrganizations.length} className="mb-4" />}

                {/* Quick Actions Section */}
                {organizations.length > 0 && (
                    <div className="mb-6">
                        <div className="mb-4">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Quick Actions</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Common tasks to manage your work and profile.</p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <Link href="/hr/leave-requests/create" className="group">
                                <Card className="border border-gray-200 bg-white py-1 transition-all duration-200 hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                                    <CardContent className="flex items-center space-x-3 px-4 py-1">
                                        <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700">
                                            <Calendar className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">Request Leave</h3>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>

                            <Link href="/hr/time-entries/create" className="group">
                                <Card className="border border-gray-200 bg-white py-1 transition-all duration-200 hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                                    <CardContent className="flex items-center space-x-3 px-4 py-1">
                                        <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700">
                                            <PlusCircle className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">Log Time</h3>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>

                            <Link href="/hr/documents" className="group">
                                <Card className="border border-gray-200 bg-white py-1 transition-all duration-200 hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                                    <CardContent className="flex items-center space-x-3 px-4 py-1">
                                        <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700">
                                            <FileText className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">Upload Documents</h3>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>

                            <Link href="/settings/profile" className="group">
                                <Card className="border border-gray-200 bg-white py-1 transition-all duration-200 hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                                    <CardContent className="flex items-center space-x-3 px-4 py-1">
                                        <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700">
                                            <User className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">Update Profile</h3>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        </div>
                    </div>
                )}

                {/* Metrics Cards */}
                <div className="mb-6 grid auto-rows-min gap-4 md:grid-cols-4">
                    {hasAdminRole ? (
                        <>
                            {/* Admin metrics */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Organizations</CardTitle>
                                    <Building className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{metrics.total_organizations}</div>
                                    <p className="text-xs text-muted-foreground">{metrics.organizations_owned} owned by you</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{metrics.total_team_members}</div>
                                    <p className="text-xs text-muted-foreground">Across all organizations</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Pending Invites</CardTitle>
                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{metrics.pending_invitations}</div>
                                    <p className="text-xs text-muted-foreground">Awaiting responses</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Trial Status</CardTitle>
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{organizations.filter((org) => org.on_trial).length}</div>
                                    <p className="text-xs text-muted-foreground">Organizations on trial</p>
                                </CardContent>
                            </Card>
                        </>
                    ) : (
                        <>
                            {/* Employee metrics */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">My Organizations</CardTitle>
                                    <Building className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{organizations.length}</div>
                                    <p className="text-xs text-muted-foreground">Organizations I belong to</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">My Role</CardTitle>
                                    <User className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold capitalize">{organizations[0]?.user_role || 'Member'}</div>
                                    <p className="text-xs text-muted-foreground">{user.job_title || 'Position not set'}</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Department</CardTitle>
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{user.department || 'N/A'}</div>
                                    <p className="text-xs text-muted-foreground">{organizations[0]?.name || 'Organization'}</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Profile Status</CardTitle>
                                    <Settings className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{user.phone && user.employee_id && user.job_title ? '✓' : '!'}</div>
                                    <p className="text-xs text-muted-foreground">
                                        {user.phone && user.employee_id && user.job_title ? 'Complete' : 'Incomplete'}
                                    </p>
                                </CardContent>
                            </Card>
                        </>
                    )}
                </div>

                {/* Employee Profile Summary - Only for employees */}
                {organizations.length > 0 && (
                    <div className="mb-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">Profile Overview</h2>
                            <Link href="/settings/profile">
                                <Button variant="outline" size="sm">
                                    <Settings className="mr-2 h-4 w-4" />
                                    Update Profile
                                </Button>
                            </Link>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Profile Information
                                </CardTitle>
                                <CardDescription>Your personal and employment details</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                                            <p className="font-medium">{user.name}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Email</label>
                                            <div className="flex items-center gap-2">
                                                <Mail className="h-4 w-4 text-muted-foreground" />
                                                <p className="text-sm">{user.email}</p>
                                            </div>
                                        </div>
                                        {user.phone && (
                                            <div>
                                                <label className="text-sm font-medium text-muted-foreground">Phone</label>
                                                <div className="flex items-center gap-2">
                                                    <Phone className="h-4 w-4 text-muted-foreground" />
                                                    <p className="text-sm">{user.phone}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        {user.employee_id && (
                                            <div>
                                                <label className="text-sm font-medium text-muted-foreground">Employee ID</label>
                                                <p className="font-medium">{user.employee_id}</p>
                                            </div>
                                        )}
                                        {user.job_title && (
                                            <div>
                                                <label className="text-sm font-medium text-muted-foreground">Job Title</label>
                                                <p className="font-medium">{user.job_title}</p>
                                            </div>
                                        )}
                                        {user.department && (
                                            <div>
                                                <label className="text-sm font-medium text-muted-foreground">Department</label>
                                                <p className="font-medium">{user.department}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        {user.hire_date && (
                                            <div>
                                                <label className="text-sm font-medium text-muted-foreground">Hire Date</label>
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                                    <p className="text-sm">{new Date(user.hire_date).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        )}
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Organization Role</label>
                                            <p className="font-medium capitalize">{organizations[0]?.user_role || 'Member'}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Current Organization</label>
                                            <p className="font-medium">{organizations[0]?.name || 'Not assigned'}</p>
                                        </div>
                                    </div>
                                </div>

                                {!user.phone || !user.employee_id || !user.job_title ? (
                                    <div className="mt-4 rounded-lg border border-yellow-200 bg-yellow-50 p-3 dark:border-yellow-800 dark:bg-yellow-900/20">
                                        <p className="text-sm text-yellow-800 dark:text-yellow-200">
                                            <strong>Profile Incomplete:</strong> Some information is missing.
                                            <Link href="/settings/profile" className="ml-1 underline hover:no-underline">
                                                Update your profile
                                            </Link>{' '}
                                            to complete your employee information.
                                        </p>
                                    </div>
                                ) : null}
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Organizations Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Your Organizations</h2>
                        {organizations.length === 0 && (
                            <Link href="/organizations/create">
                                <Button size="sm">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create Organization
                                </Button>
                            </Link>
                        )}
                    </div>

                    {organizations.length === 0 ? (
                        <Card>
                            <CardContent className="py-12 text-center">
                                <Building className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                                <h3 className="mb-2 text-lg font-medium">No organizations yet</h3>
                                <p className="mb-6 text-muted-foreground">Create your first organization to get started.</p>
                                <Link href="/organizations/create">
                                    <Button>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Create Organization
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {organizations.map((org) => (
                                <Card key={org.id} className="transition-shadow hover:shadow-md">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            {org.name}
                                            {org.is_owner && <Crown className="h-4 w-4 text-yellow-500" />}
                                        </CardTitle>
                                        <CardDescription>{org.description || 'No description'}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Role:</span>
                                                <span className="capitalize">{org.user_role}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Members:</span>
                                                <span>{org.users_count}</span>
                                            </div>
                                            {org.on_trial && (
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Trial ends:</span>
                                                    <span className="text-orange-600">{new Date(org.trial_ends_at!).toLocaleDateString()}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Status:</span>
                                                <span className={org.has_active_subscription ? 'text-green-600' : 'text-orange-600'}>
                                                    {org.has_active_subscription ? 'Active' : 'Trial'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="mt-4 flex gap-2">
                                            <Link href={`/organizations/${org.slug}`} className="flex-1">
                                                <Button variant="outline" size="sm" className="w-full">
                                                    View
                                                </Button>
                                            </Link>
                                            {org.is_owner && (
                                                <Link href={`/organizations/${org.slug}/subscriptions`} className="flex-1">
                                                    <Button variant="outline" size="sm" className="w-full">
                                                        Billing
                                                    </Button>
                                                </Link>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Common tasks to manage your organizations and teams.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-2 md:grid-cols-3">
                            <Link href="/organizations">
                                <Button variant="outline" className="w-full justify-start">
                                    <Building className="mr-2 h-4 w-4" />
                                    Manage Organizations
                                </Button>
                            </Link>
                            {organizations.length === 0 && (
                                <Link href="/organizations/create">
                                    <Button variant="outline" className="w-full justify-start">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Create Organization
                                    </Button>
                                </Link>
                            )}
                            <Link href="/settings">
                                <Button variant="outline" className="w-full justify-start">
                                    <Users className="mr-2 h-4 w-4" />
                                    Account Settings
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
