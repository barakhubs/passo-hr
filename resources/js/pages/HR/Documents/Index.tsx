import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, Download, Eye, FileText, Filter, Search, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    department?: string;
}

interface EmployeeDocument {
    id: number;
    name: string;
    type: string;
    access_level: string;
    category?: string;
    file_path: string;
    file_size: number;
    expiry_date?: string;
    is_confidential: boolean;
    created_at: string;
    updated_at: string;
    user: User;
    project?: {
        id: number;
        name: string;
    };
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    organization: Organization;
    documents: EmployeeDocument[];
    documentTypes: Record<string, string>;
    accessLevels: Record<string, string>;
    categories: Record<string, string>;
    projects: Array<{ id: number; name: string }>;
    canManageDocuments: boolean;
}

export default function DocumentsIndex({ documents, documentTypes, accessLevels, categories, projects, canManageDocuments }: Props) {
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [accessLevelFilter, setAccessLevelFilter] = useState('all');
    const [projectFilter, setProjectFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    const filteredDocuments = documents.filter((document) => {
        const matchesSearch =
            document.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            document.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            document.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (document.category && document.category.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesType = typeFilter === 'all' || document.type === typeFilter;
        const matchesAccessLevel = accessLevelFilter === 'all' || document.access_level === accessLevelFilter;
        const matchesCategory = categoryFilter === 'all' || (categoryFilter === 'none' && !document.category) || document.category === categoryFilter;
        const matchesProject =
            projectFilter === 'all' ||
            (projectFilter === 'none' && !document.project) ||
            (document.project && document.project.id.toString() === projectFilter);

        const isExpired = document.expiry_date && new Date(document.expiry_date) < new Date();
        const isExpiringSoon =
            document.expiry_date &&
            new Date(document.expiry_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) &&
            new Date(document.expiry_date) >= new Date();

        let matchesStatus = true;
        if (statusFilter === 'expired') {
            matchesStatus = !!isExpired;
        } else if (statusFilter === 'expiring-soon') {
            matchesStatus = !!isExpiringSoon;
        } else if (statusFilter === 'valid') {
            matchesStatus = !isExpired && !isExpiringSoon;
        }

        return matchesSearch && matchesType && matchesAccessLevel && matchesCategory && matchesProject && matchesStatus;
    });

    const handleDownload = (documentId: number) => {
        router.get(`/hr/documents/${documentId}/download`);
    };

    const handleDelete = (documentId: number) => {
        if (confirm('Are you sure you want to delete this document?')) {
            router.delete(`/hr/documents/${documentId}`);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'No expiry';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getExpiryStatus = (expiryDate?: string) => {
        if (!expiryDate) return { status: 'none', color: 'bg-gray-100 text-gray-800' };

        const expiry = new Date(expiryDate);
        const now = new Date();
        const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        if (expiry < now) {
            return { status: 'expired', color: 'bg-red-100 text-red-800' };
        } else if (expiry < thirtyDaysFromNow) {
            return { status: 'expiring-soon', color: 'bg-yellow-100 text-yellow-800' };
        } else {
            return { status: 'valid', color: 'bg-green-100 text-green-800' };
        }
    };

    const getTypeColor = (type: string) => {
        const colors = {
            Contract: 'bg-blue-100 text-blue-800',
            'ID Document': 'bg-purple-100 text-purple-800',
            Certification: 'bg-green-100 text-green-800',
            'Performance Review': 'bg-orange-100 text-orange-800',
            'Training Certificate': 'bg-cyan-100 text-cyan-800',
            'Policy Acknowledgment': 'bg-pink-100 text-pink-800',
        };
        return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    const expiredCount = documents.filter((doc) => {
        return doc.expiry_date && new Date(doc.expiry_date) < new Date();
    }).length;
    const expiringSoonCount = documents.filter((doc) => {
        if (!doc.expiry_date) return false;
        const expiry = new Date(doc.expiry_date);
        const now = new Date();
        const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        return expiry >= now && expiry < thirtyDaysFromNow;
    }).length;

    return (
        <AppLayout>
            <Head title="Employee Documents" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Employee Documents</h1>
                        <p className="text-muted-foreground">Manage employee documents and track expiry dates</p>
                    </div>
                    <Button asChild>
                        <Link href="/hr/documents/create">
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Document
                        </Link>
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{documents.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Expired</CardTitle>
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{expiredCount}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
                            <AlertTriangle className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">{expiringSoonCount}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Document Types</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{documentTypes.length}</div>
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
                                    placeholder="Search by document name, employee, or type..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="max-w-sm"
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <Filter className="h-4 w-4" />
                                <Select value={typeFilter} onValueChange={setTypeFilter}>
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        {Object.entries(documentTypes).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={accessLevelFilter} onValueChange={setAccessLevelFilter}>
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Access</SelectItem>
                                        {Object.entries(accessLevels).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                    <SelectTrigger className="w-36">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        <SelectItem value="none">No Category</SelectItem>
                                        {Object.entries(categories).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={projectFilter} onValueChange={setProjectFilter}>
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Projects</SelectItem>
                                        <SelectItem value="none">No Project</SelectItem>
                                        {projects.map((project) => (
                                            <SelectItem key={project.id} value={project.id.toString()}>
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-36">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="valid">Valid</SelectItem>
                                        <SelectItem value="expiring-soon">Expiring Soon</SelectItem>
                                        <SelectItem value="expired">Expired</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* Documents Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Documents ({filteredDocuments.length})</CardTitle>
                        <CardDescription>View and manage employee documents</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Document</TableHead>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Access Level</TableHead>
                                    <TableHead>Project</TableHead>
                                    <TableHead>Size</TableHead>
                                    <TableHead>Expiry Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredDocuments.map((document) => {
                                    const expiryStatus = getExpiryStatus(document.expiry_date);
                                    return (
                                        <TableRow key={document.id}>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                                    <div>
                                                        <div className="font-medium">{document.name}</div>
                                                        {document.is_confidential && (
                                                            <Badge variant="secondary" className="text-xs">
                                                                Confidential
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">{document.user.name}</div>
                                                    <div className="text-sm text-muted-foreground">{document.user.department || 'No department'}</div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getTypeColor(document.type)}>{document.type}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                {document.category ? (
                                                    <span className="text-sm">{categories[document.category] || document.category}</span>
                                                ) : (
                                                    <span className="text-sm text-muted-foreground">No category</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{accessLevels[document.access_level] || document.access_level}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                {document.project ? (
                                                    <span className="text-sm font-medium">{document.project.name}</span>
                                                ) : (
                                                    <span className="text-sm text-muted-foreground">No project</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm">{formatFileSize(document.file_size)}</span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm">{formatDate(document.expiry_date)}</span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={expiryStatus.color}>
                                                    {expiryStatus.status === 'expired' && 'Expired'}
                                                    {expiryStatus.status === 'expiring-soon' && 'Expiring Soon'}
                                                    {expiryStatus.status === 'valid' && 'Valid'}
                                                    {expiryStatus.status === 'none' && 'No Expiry'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    <Button variant="outline" size="sm" asChild>
                                                        <Link href={`/hr/documents/${document.id}`}>
                                                            <Eye className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleDownload(document.id)}>
                                                        <Download className="h-4 w-4" />
                                                    </Button>
                                                    {canManageDocuments && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleDelete(document.id)}
                                                            className="text-red-600 hover:text-red-700"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>

                        {filteredDocuments.length === 0 && (
                            <div className="py-8 text-center">
                                <p className="text-muted-foreground">
                                    {searchTerm || typeFilter !== 'all' || statusFilter !== 'all'
                                        ? 'No documents found matching your filters.'
                                        : 'No documents found.'}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
