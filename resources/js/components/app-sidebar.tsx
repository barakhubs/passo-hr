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
import { Brain, Building, Calendar, Clock, Crown, FileText, LayoutGrid, Package, UserCheck, Users } from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
];

const hrNavItems: NavItem[] = [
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
        title: 'Time Tracking',
        href: '/hr/time-entries',
        icon: Clock,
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
    // const isHrAdmin = auth.user?.is_hr_admin;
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
                {/* {isHrAdmin && (
                                <SidebarGroup className="px-2 py-0">
                                    <SidebarGroupLabel>HR Management</SidebarGroupLabel>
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
                )} */}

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
