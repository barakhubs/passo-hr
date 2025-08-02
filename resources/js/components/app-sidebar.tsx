import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    Brain,
    Building,
    Calendar,
    Clock,
    Crown,
    FileText,
    FolderOpen,
    LayoutGrid,
    Package,
    Settings,
    UserCheck,
    UserPlus,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
];

// HR navigation items for admins (full access)
const hrAdminNavItems: NavItem[] = [
    {
        title: 'HR Dashboard',
        href: '/hr/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Employees',
        href: '/hr/employees',
        icon: UserCheck,
    },
    {
        title: 'Leave Requests',
        href: '/hr/leave-requests',
        icon: Calendar,
    },
    {
        title: 'Documents',
        href: '/hr/documents',
        icon: FileText,
    },
    {
        title: 'Projects',
        href: '/hr/projects',
        icon: FolderOpen,
    },
    {
        title: 'Time Tracking',
        href: '/hr/time-entries',
        icon: Clock,
    },
];

// HR navigation items for regular employees (limited access)
const hrEmployeeNavItems: NavItem[] = [
    {
        title: 'My Profile',
        href: '/settings/profile',
        icon: UserCheck,
    },
    {
        title: 'My Leave Requests',
        href: '/hr/leave-requests',
        icon: Calendar,
    },
    {
        title: 'My Documents',
        href: '/hr/documents',
        icon: FileText,
    },
    {
        title: 'My Time Tracking',
        href: '/hr/time-entries',
        icon: Clock,
    },
];

// Organization admin navigation items
const orgAdminNavItems: NavItem[] = [
    {
        title: 'Organization Settings',
        href: '/organizations/settings',
        icon: Settings,
    },
    {
        title: 'Invite Members',
        href: '/organizations/invitations/create',
        icon: UserPlus,
    },
    {
        title: 'Manage Members',
        href: '/organizations/members',
        icon: Users,
    },
];

// Project Manager navigation items
const projectManagerNavItems: NavItem[] = [
    {
        title: 'My Team',
        href: '/hr/project-manager/team',
        icon: Users,
    },
    {
        title: 'Team Time Entries',
        href: '/hr/project-manager/time-entries',
        icon: Clock,
    },
    {
        title: 'Team Leave Requests',
        href: '/hr/project-manager/leave-requests',
        icon: Calendar,
    },
];

const superAdminNavItems: NavItem[] = [
    {
        title: 'Super Admin Dashboard',
        href: '/super-admin/dashboard',
        icon: Crown,
    },
    {
        title: 'Manage Organizations',
        href: '/super-admin/organizations',
        icon: Building,
    },
    {
        title: 'Manage Users',
        href: '/super-admin/users',
        icon: Users,
    },
    {
        title: 'Manage Plans',
        href: '/super-admin/plans',
        icon: Package,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Chat With Passo AI',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: Brain,
    },
];

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const page = usePage();
    const isSuperAdmin = auth.user?.is_super_admin;

    // Get user's role in current organization
    const userRole = auth.user?.role || 'member';
    const isOrgAdmin = userRole === 'admin';

    // Check if user is a project manager (has assigned projects)
    const isProjectManager = Array.isArray(auth.user?.assigned_projects) && auth.user.assigned_projects.length > 0;

    // Determine which HR navigation items to show
    const hrNavItems = isOrgAdmin ? hrAdminNavItems : hrEmployeeNavItems;

    console.log('User role:', userRole);
    console.log('Is org admin:', isOrgAdmin);
    console.log('Is project manager:', isProjectManager);
    console.log('Is super admin:', isSuperAdmin);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />

                {/* HR Management Section - Different content based on role */}
                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>{isOrgAdmin ? 'HR Management' : 'My HR'}</SidebarGroupLabel>
                    <SidebarMenu>
                        {hrNavItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton asChild isActive={page.url.startsWith(item.href)} tooltip={{ children: item.title }}>
                                    <Link href={item.href} prefetch>
                                        {item.icon && <item.icon />}
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>

                {/* Project Manager Section - Only for project managers */}
                {isProjectManager && !isOrgAdmin && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Project Management</SidebarGroupLabel>
                        <SidebarMenu>
                            {projectManagerNavItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild isActive={page.url.startsWith(item.href)} tooltip={{ children: item.title }}>
                                        <Link href={item.href} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                )}

                {/* Organization Admin Section - Only for organization admins */}
                {isOrgAdmin && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Organization</SidebarGroupLabel>
                        <SidebarMenu>
                            {orgAdminNavItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild isActive={page.url.startsWith(item.href)} tooltip={{ children: item.title }}>
                                        <Link href={item.href} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                )}

                {/* Super Admin Section - Only for super admins */}
                {isSuperAdmin && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Super Admin</SidebarGroupLabel>
                        <SidebarMenu>
                            {superAdminNavItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild isActive={page.url.startsWith(item.href)} tooltip={{ children: item.title }}>
                                        <Link href={item.href} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                )}
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
