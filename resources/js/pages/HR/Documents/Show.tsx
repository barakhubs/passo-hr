import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Download, FileText, Trash2, User } from 'lucide-react';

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
    file_path: string;
    file_name: string;
    file_size: number;
    mime_type: string;
    description?: string;
    expiry_date?: string;
    is_confidential: boolean;
    created_at: string;
    updated_at: string;
    user: User;
    uploader: User;
}

interface Organization {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    document: EmployeeDocument;
    organization: Organization;
    canManageDocuments: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Documents', href: '/hr/documents' },
    { title: 'Document Details', href: '#' },
];

export default function DocumentsShow({ document, canManageDocuments }: Props) {
    const handleDownload = () => {
        router.get(`/hr/documents/${document.id}/download`);
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
            router.delete(`/hr/documents/${document.id}`, {
                onSuccess: () => {
                    // Redirect will be handled by the backend
                },
            });
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatExpiryDate = (dateString?: string) => {
        if (!dateString) return 'No expiry date';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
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
            contract: 'bg-blue-100 text-blue-800',
            id: 'bg-purple-100 text-purple-800',
            passport: 'bg-indigo-100 text-indigo-800',
            resume: 'bg-green-100 text-green-800',
            certificate: 'bg-orange-100 text-orange-800',
            tax_form: 'bg-cyan-100 text-cyan-800',
            other: 'bg-gray-100 text-gray-800',
        };
        return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    const expiryStatus = getExpiryStatus(document.expiry_date);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Document: ${document.name}`} />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" asChild>
                            <Link href="/hr/documents">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Documents
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold">{document.name}</h1>
                            <p className="text-muted-foreground">Document details and information</p>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        <Button onClick={handleDownload}>
                            <Download className="mr-2 h-4 w-4" />
                            Download
                        </Button>
                        {canManageDocuments && (
                            <Button variant="destructive" onClick={handleDelete}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Document Information */}
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <FileText className="h-5 w-5" />
                                    <span>Document Information</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Document Name</h4>
                                        <p className="mt-1">{document.name}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Type</h4>
                                        <Badge className={getTypeColor(document.type)} variant="secondary">
                                            {document.type.replace('_', ' ').toUpperCase()}
                                        </Badge>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">File Name</h4>
                                        <p className="mt-1 font-mono text-sm">{document.file_name}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">File Size</h4>
                                        <p className="mt-1">{formatFileSize(document.file_size)}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">MIME Type</h4>
                                        <p className="mt-1 font-mono text-sm">{document.mime_type}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Confidential</h4>
                                        <Badge variant={document.is_confidential ? 'destructive' : 'secondary'}>
                                            {document.is_confidential ? 'Yes' : 'No'}
                                        </Badge>
                                    </div>
                                </div>

                                {document.description && (
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                                        <p className="mt-1 text-sm leading-relaxed">{document.description}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Expiry Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Calendar className="h-5 w-5" />
                                    <span>Expiry Information</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Expiry Date</h4>
                                        <p className="mt-1">{formatExpiryDate(document.expiry_date)}</p>
                                    </div>
                                    <Badge className={expiryStatus.color}>
                                        {expiryStatus.status === 'expired' && 'Expired'}
                                        {expiryStatus.status === 'expiring-soon' && 'Expiring Soon'}
                                        {expiryStatus.status === 'valid' && 'Valid'}
                                        {expiryStatus.status === 'none' && 'No Expiry'}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Information */}
                    <div className="space-y-6">
                        {/* Employee Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <User className="h-5 w-5" />
                                    <span>Employee</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Name</h4>
                                    <p className="mt-1 font-medium">{document.user.name}</p>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Email</h4>
                                    <p className="mt-1 text-sm">{document.user.email}</p>
                                </div>
                                {document.user.department && (
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Department</h4>
                                        <p className="mt-1 text-sm">{document.user.department}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Upload Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Upload Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Uploaded By</h4>
                                    <p className="mt-1">{document.uploader.name}</p>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Upload Date</h4>
                                    <p className="mt-1 text-sm">{formatDate(document.created_at)}</p>
                                </div>
                                {document.updated_at !== document.created_at && (
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Last Modified</h4>
                                        <p className="mt-1 text-sm">{formatDate(document.updated_at)}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
