import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { Crown, Eye, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
}

interface ProjectMember extends User {
    pivot: {
        role: 'manager' | 'member' | 'viewer';
        assigned_at: string;
        assigned_by: number;
    };
}

interface Project {
    id: number;
    name: string;
    description?: string;
    status: string;
    users: ProjectMember[];
}

interface Props {
    project: Project;
    availableUsers: User[];
}

export default function ProjectMembers({ project, availableUsers }: Props) {
    const [showAddForm, setShowAddForm] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        user_id: '',
        role: 'member' as 'manager' | 'member' | 'viewer',
    });

    const handleAddMember = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('hr.projects.members.store', project.id), {
            onSuccess: () => {
                reset();
                setShowAddForm(false);
            },
        });
    };

    const handleRemoveMember = (userId: number) => {
        router.delete(route('hr.projects.members.destroy', { project: project.id, user: userId }));
    };

    const getRoleIcon = (role: string) => {
        switch (role) {
            case 'manager':
                return <Crown className="h-4 w-4" />;
            case 'viewer':
                return <Eye className="h-4 w-4" />;
            default:
                return null;
        }
    };

    const getRoleBadgeVariant = (role: string) => {
        switch (role) {
            case 'manager':
                return 'default';
            case 'viewer':
                return 'secondary';
            default:
                return 'outline';
        }
    };

    return (
        <AppLayout>
            <Head title={`Project Members - ${project.name}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Project Members</h1>
                        <p className="text-muted-foreground">{project.name}</p>
                    </div>
                    <Button onClick={() => setShowAddForm(true)}>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Add Member
                    </Button>
                </div>

                <div className="py-12">
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            {/* Project Info */}
                            <div className="lg:col-span-1">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Project Details</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2">
                                            <div>
                                                <Label className="text-sm font-medium">Name</Label>
                                                <p className="text-sm text-gray-600">{project.name}</p>
                                            </div>
                                            {project.description && (
                                                <div>
                                                    <Label className="text-sm font-medium">Description</Label>
                                                    <p className="text-sm text-gray-600">{project.description}</p>
                                                </div>
                                            )}
                                            <div>
                                                <Label className="text-sm font-medium">Status</Label>
                                                <Badge variant="outline" className="ml-2">
                                                    {project.status}
                                                </Badge>
                                            </div>
                                            <div>
                                                <Label className="text-sm font-medium">Total Members</Label>
                                                <p className="text-sm text-gray-600">
                                                    {project.users.length
                                                        ? project.users.length + (project.users.length > 1 ? ' members' : ' member')
                                                        : 'No members assigned yet'}
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Members List */}
                            <div className="lg:col-span-2">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Team Members</CardTitle>
                                        <CardDescription>Manage who has access to this project and their roles</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        {project.users.length === 0 ? (
                                            <div className="py-8 text-center">
                                                <p className="text-gray-500">No members assigned to this project yet.</p>
                                                <Button onClick={() => setShowAddForm(true)} className="mt-4" variant="outline">
                                                    <UserPlus className="mr-2 h-4 w-4" />
                                                    Add First Member
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {project.users.map((member) => (
                                                    <div key={member.id} className="flex items-center justify-between rounded-lg border p-4">
                                                        <div className="flex items-center space-x-4">
                                                            <Avatar>
                                                                <AvatarImage src={member.avatar} />
                                                                <AvatarFallback>
                                                                    {member.name
                                                                        .split(' ')
                                                                        .map((n) => n[0])
                                                                        .join('')
                                                                        .toUpperCase()}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div>
                                                                <h4 className="font-medium">{member.name}</h4>
                                                                <p className="text-sm text-gray-500">{member.email}</p>
                                                                <p className="text-xs text-gray-400">
                                                                    Added {new Date(member.pivot.assigned_at).toLocaleDateString()}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <Badge
                                                                variant={getRoleBadgeVariant(member.pivot.role)}
                                                                className="flex items-center space-x-1"
                                                            >
                                                                {getRoleIcon(member.pivot.role)}
                                                                <span className="capitalize">{member.pivot.role}</span>
                                                            </Badge>
                                                            <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>Remove Member</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            Are you sure you want to remove {member.name} from this project? This
                                                                            action cannot be undone.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                        <AlertDialogAction
                                                                            onClick={() => handleRemoveMember(member.id)}
                                                                            className="bg-red-600 hover:bg-red-700"
                                                                        >
                                                                            Remove
                                                                        </AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>

                        {/* Add Member Form */}
                        <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
                            <DialogContent className="max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Add Team Member</DialogTitle>
                                    <DialogDescription>Assign a new member to this project</DialogDescription>
                                </DialogHeader>

                                <form onSubmit={handleAddMember} className="space-y-4">
                                    <div>
                                        <Label htmlFor="user_id">Select User</Label>
                                        <Select value={data.user_id} onValueChange={(value) => setData('user_id', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Choose a user..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {availableUsers.map((user) => (
                                                    <SelectItem key={user.id} value={user.id.toString()}>
                                                        {user.name} ({user.email})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.user_id && <p className="mt-1 text-sm text-red-600">{errors.user_id}</p>}
                                    </div>

                                    <div>
                                        <Label htmlFor="role">Role</Label>
                                        <Select value={data.role} onValueChange={(value: 'manager' | 'member' | 'viewer') => setData('role', value)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="manager">Manager</SelectItem>
                                                <SelectItem value="member">Member</SelectItem>
                                                <SelectItem value="viewer">Viewer</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
                                    </div>

                                    <DialogFooter>
                                        <Button type="submit" disabled={processing}>
                                            {processing ? 'Adding...' : 'Add Member'}
                                        </Button>
                                        <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                                            Cancel
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
