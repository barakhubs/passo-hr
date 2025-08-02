import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, Plus, Search, Users } from 'lucide-react';
import { useState } from 'react';

interface TeamMember {
    id: number;
    name: string;
    email: string;
    employee_id?: string;
    job_title?: string;
    department?: string;
    role: string;
    projects: Array<{
        id: number;
        name: string;
        description?: string;
    }>;
}

interface Project {
    id: number;
    name: string;
    description?: string;
    members_count: number;
}

interface AvailableUser {
    id: number;
    name: string;
    email: string;
    job_title?: string;
    department?: string;
}

interface Props {
    teamMembers: TeamMember[];
    managedProjects: Project[];
    availableUsers: AvailableUser[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Project Management', href: '/hr/project-manager/team' },
    { title: 'My Team', href: '/hr/project-manager/team' },
];

export default function Index({ teamMembers, managedProjects, availableUsers }: Props) {
    const [search, setSearch] = useState('');
    const [addMemberDialogOpen, setAddMemberDialogOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState('');
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedRole, setSelectedRole] = useState('member');

    const filteredMembers = teamMembers.filter(
        (member) =>
            member.name.toLowerCase().includes(search.toLowerCase()) ||
            member.email.toLowerCase().includes(search.toLowerCase()) ||
            member.projects.some((project) => project.name.toLowerCase().includes(search.toLowerCase())),
    );

    const handleAddMember = () => {
        if (!selectedProject || !selectedUser) {
            return;
        }

        router.post(
            '/hr/project-manager/team/add-member',
            {
                project_id: selectedProject,
                user_id: selectedUser,
                role: selectedRole,
            },
            {
                onSuccess: () => {
                    setAddMemberDialogOpen(false);
                    setSelectedProject('');
                    setSelectedUser('');
                    setSelectedRole('member');
                },
            },
        );
    };

    // Check if selected user is already in selected project
    const isUserAlreadyInProject = () => {
        if (!selectedUser || !selectedProject) return false;

        const user = teamMembers.find((member) => member.id.toString() === selectedUser);
        return user?.projects.some((project) => project.id.toString() === selectedProject) || false;
    };

    // Get users that are not already in the selected project
    const getAvailableUsersForProject = () => {
        // Always return all available users - we'll show them all and filter on the backend
        return availableUsers;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Team - Project Manager" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">My Team</h1>
                        <p className="text-muted-foreground">Manage team members across your projects</p>
                    </div>

                    <Dialog open={addMemberDialogOpen} onOpenChange={setAddMemberDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Add Member to Project
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add Team Member to Project</DialogTitle>
                                <DialogDescription>Select a team member and choose which project to add them to.</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">

                                <div className="grid gap-2">
                                    <Label htmlFor="user">Team Member</Label>
                                    <Select value={selectedUser} onValueChange={setSelectedUser}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a team member to add" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {getAvailableUsersForProject().length === 0 ? (
                                                <div className="p-2 text-sm text-muted-foreground">No available users found</div>
                                            ) : (
                                                getAvailableUsersForProject().map((user) => (
                                                    <SelectItem key={user.id} value={user.id.toString()}>
                                                        <div className="flex flex-col">
                                                            <span className="font-medium">{user.name}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {user.email}
                                                                {user.job_title && ` • ${user.job_title}`}
                                                                {user.department && ` • ${user.department}`}
                                                            </span>
                                                        </div>
                                                    </SelectItem>
                                                ))
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Warning if user is already in project */}
                                {isUserAlreadyInProject() && (
                                    <div className="rounded-md border border-yellow-200 bg-yellow-50 p-3">
                                        <p className="text-sm text-yellow-800">⚠️ This user is already a member of the selected project.</p>
                                    </div>
                                )}

                                <div className="grid gap-2">
                                    <Label htmlFor="project">Project</Label>
                                    <Select value={selectedProject} onValueChange={setSelectedProject}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a project" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {managedProjects.map((project) => (
                                                <SelectItem key={project.id} value={project.id.toString()}>
                                                    {project.name}
                                                    <span className="ml-2 text-xs text-muted-foreground">({project.members_count} members)</span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="role">Role</Label>
                                    <Select value={selectedRole} onValueChange={setSelectedRole}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="member">Member</SelectItem>
                                            <SelectItem value="lead">Lead</SelectItem>
                                            <SelectItem value="developer">Developer</SelectItem>
                                            <SelectItem value="designer">Designer</SelectItem>
                                            <SelectItem value="analyst">Analyst</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setAddMemberDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleAddMember} disabled={!selectedProject || !selectedUser || isUserAlreadyInProject()}>
                                    Add Member
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Projects Overview */}
                <div className="grid gap-4 md:grid-cols-3">
                    {managedProjects.map((project) => (
                        <Card key={project.id}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">{project.name}</CardTitle>
                                {project.description && <CardDescription className="text-sm">{project.description}</CardDescription>}
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Users className="h-4 w-4" />
                                    <span>{project.members_count} members</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Team Members */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Team Members</CardTitle>
                                <CardDescription>All team members across your managed projects</CardDescription>
                            </div>
                        </div>

                        {/* Search */}
                        <div className="flex items-center space-x-2">
                            <div className="relative flex-1">
                                <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search team members..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-8"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {filteredMembers.length === 0 ? (
                            <div className="py-8 text-center">
                                <Users className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                                <h3 className="mb-2 text-lg font-medium">No team members found</h3>
                                <p className="text-muted-foreground">
                                    {search ? 'No team members match your search criteria.' : 'No team members assigned to your projects yet.'}
                                </p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Department</TableHead>
                                        <TableHead>Projects</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredMembers.map((member) => (
                                        <TableRow key={member.id}>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">{member.name}</div>
                                                    <div className="text-sm text-muted-foreground">{member.email}</div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                                    {member.role}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm">
                                                    <div>{member.job_title || 'N/A'}</div>
                                                    <div className="text-muted-foreground">{member.department || 'No department'}</div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1">
                                                    {member.projects.map((project) => (
                                                        <span
                                                            key={project.id}
                                                            className="inline-flex items-center rounded bg-gray-100 px-2 py-1 text-xs text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                                                        >
                                                            {project.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/hr/project-manager/team/${member.id}`}>
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
