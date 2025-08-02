<?php

namespace App\Models;

use App\Traits\HasUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmployeeDocument extends Model
{
    use HasFactory, HasUuid;

    protected $fillable = [
        'user_id',
        'organization_id',
        'project_id',
        'name',
        'type',
        'access_level',
        'category',
        'file_path',
        'file_name',
        'mime_type',
        'file_size',
        'uploaded_by',
        'description',
        'is_confidential',
        'expiry_date',
    ];

    protected $casts = [
        'expiry_date' => 'datetime',
        'is_confidential' => 'boolean',
    ];

    /**
     * Get the user this document belongs to.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the organization this document belongs to.
     */
    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * Get the project this document belongs to (if applicable).
     */
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Get the user who uploaded this document.
     */
    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /**
     * Check if the document is expired.
     */
    public function isExpired(): bool
    {
        return $this->expiry_date && $this->expiry_date->isPast();
    }

    /**
     * Check if the document is expiring soon (within 30 days).
     */
    public function isExpiringSoon(): bool
    {
        return $this->expiry_date && $this->expiry_date->isBefore(now()->addDays(30));
    }

    /**
     * Get file size in human readable format.
     */
    public function getFormattedFileSizeAttribute(): string
    {
        $bytes = $this->file_size;
        $units = ['B', 'KB', 'MB', 'GB'];

        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }

        return round($bytes, 2) . ' ' . $units[$i];
    }

    /**
     * Get available document types.
     */
    public static function getDocumentTypes(): array
    {
        return [
            'contract' => 'Employment Contract',
            'id' => 'ID Document',
            'passport' => 'Passport',
            'resume' => 'Resume/CV',
            'certificate' => 'Certificate',
            'tax_form' => 'Tax Form',
            'policy' => 'Policy Document',
            'manual' => 'Manual/Guide',
            'report' => 'Report',
            'invoice' => 'Invoice',
            'receipt' => 'Receipt',
            'other' => 'Other',
        ];
    }

    /**
     * Get available access levels.
     */
    public static function getAccessLevels(): array
    {
        return [
            'personal' => 'Personal Document',
            'project' => 'Project Document',
            'organization' => 'Organization Document',
        ];
    }

    /**
     * Get available categories.
     */
    public static function getCategories(): array
    {
        return [
            'hr' => 'Human Resources',
            'finance' => 'Finance',
            'legal' => 'Legal',
            'technical' => 'Technical',
            'training' => 'Training',
            'compliance' => 'Compliance',
            'general' => 'General',
        ];
    }

    /**
     * Scope to get confidential documents.
     */
    public function scopeConfidential($query)
    {
        return $query->where('is_confidential', true);
    }

    /**
     * Scope to get non-confidential documents.
     */
    public function scopePublic($query)
    {
        return $query->where('is_confidential', false);
    }

    /**
     * Scope to get documents expiring soon.
     */
    public function scopeExpiringSoon($query)
    {
        return $query->where('expiry_date', '<=', now()->addDays(30))
            ->where('expiry_date', '>', now());
    }

    /**
     * Scope to get expired documents.
     */
    public function scopeExpired($query)
    {
        return $query->where('expiry_date', '<', now());
    }
}
