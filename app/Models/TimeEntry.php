<?php

namespace App\Models;

use App\Traits\HasUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TimeEntry extends Model
{
    use HasFactory, HasUuid;

    protected $fillable = [
        'user_id',
        'organization_id',
        'project_id',
        'task_title',
        'description',
        'date',
        'start_time',
        'end_time',
        'duration_minutes',
        'is_billable',
        'hourly_rate',
        'status',
        'approved_by',
        'approved_at',
        'rejection_reason',
    ];

    // Status constants
    const STATUS_RUNNING = 'running';
    const STATUS_STOPPED = 'stopped';
    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';

    public static function getStatuses(): array
    {
        return [
            self::STATUS_RUNNING => 'Running',
            self::STATUS_STOPPED => 'Stopped',
            self::STATUS_PENDING => 'Pending Review',
            self::STATUS_APPROVED => 'Approved',
            self::STATUS_REJECTED => 'Rejected',
        ];
    }

    protected $casts = [
        'date' => 'date',
        'start_time' => 'datetime',
        'end_time' => 'datetime',
        'approved_at' => 'datetime',
        'is_billable' => 'boolean',
        'hourly_rate' => 'decimal:2',
    ];

    /**
     * Get the user this time entry belongs to.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the organization this time entry belongs to.
     */
    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * Get the project this time entry belongs to.
     */
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * Get the user who approved this time entry.
     */
    public function approvedBy()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /**
     * Check if the time entry is currently running.
     */
    public function isRunning(): bool
    {
        return $this->status === self::STATUS_RUNNING;
    }

    /**
     * Check if the time entry is stopped.
     */
    public function isStopped(): bool
    {
        return $this->status === self::STATUS_STOPPED;
    }

    /**
     * Check if the time entry is pending review.
     */
    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    /**
     * Check if the time entry is approved.
     */
    public function isApproved(): bool
    {
        return $this->status === self::STATUS_APPROVED;
    }

    /**
     * Check if the time entry is rejected.
     */
    public function isRejected(): bool
    {
        return $this->status === self::STATUS_REJECTED;
    }

    /**
     * Check if user can edit this time entry.
     */
    public function canEdit(User $user): bool
    {
        // Users can edit their own entries if not approved
        if ($this->user_id === $user->id && !$this->isApproved()) {
            return true;
        }

        // HR/Admin can edit all entries
        if ($user->isAdminOf($this->organization)) {
            return true;
        }

        // Project Manager can edit entries for their projects
        if ($this->project_id) {
            $project = $this->project()->first();
            if ($project && $user->isProjectManagerOfProject($project)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if user can delete this time entry.
     */
    public function canDelete(User $user): bool
    {
        // Users can delete their own entries if not approved
        if ($this->user_id === $user->id && !$this->isApproved()) {
            return true;
        }

        // HR/Admin can delete all entries
        if ($user->isAdminOf($this->organization)) {
            return true;
        }

        // Project Manager can delete entries for their projects
        if ($this->project_id) {
            $project = $this->project()->first();
            if ($project && $user->isProjectManagerOfProject($project)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if user can change status of this time entry.
     */
    public function canChangeStatus(User $user): bool
    {
        // Users can change status of their own entries (except to approved)
        if ($this->user_id === $user->id) {
            return true;
        }

        // HR/Admin can change any status
        if ($user->isAdminOf($this->organization)) {
            return true;
        }

        // Project Manager can change status for their projects
        if ($this->project_id) {
            $project = $this->project()->first();
            if ($project && $user->isProjectManagerOfProject($project)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if user can approve/reject this time entry.
     */
    public function canApprove(User $user): bool
    {
        // HR/Admin can approve any entry
        if ($user->isAdminOf($this->organization)) {
            return true;
        }

        // Project Manager can approve entries for their projects
        if ($this->project_id) {
            $project = $this->project()->first();
            if ($project && $user->isProjectManagerOfProject($project)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Start the time entry.
     */
    public function start(): void
    {
        $this->update([
            'start_time' => now(),
            'end_time' => null,
            'duration_minutes' => null,
            'status' => self::STATUS_RUNNING,
        ]);
    }

    /**
     * Stop the time entry and calculate duration.
     */
    public function stop(): void
    {
        $endTime = now();
        $duration = $this->start_time->diffInMinutes($endTime);

        $this->update([
            'end_time' => $endTime,
            'duration_minutes' => $duration,
            'status' => self::STATUS_STOPPED,
        ]);
    }

    /**
     * Get duration in hours and minutes format.
     */
    public function getFormattedDurationAttribute(): string
    {
        if (!$this->duration_minutes) {
            return '0h 0m';
        }

        $hours = floor($this->duration_minutes / 60);
        $minutes = $this->duration_minutes % 60;

        return "{$hours}h {$minutes}m";
    }

    /**
     * Get duration in decimal hours.
     */
    public function getDurationHoursAttribute(): float
    {
        return $this->duration_minutes ? round($this->duration_minutes / 60, 2) : 0;
    }

    /**
     * Calculate billable amount.
     */
    public function getBillableAmountAttribute(): float
    {
        if (!$this->is_billable || !$this->hourly_rate || !$this->duration_minutes) {
            return 0;
        }

        return round($this->duration_hours * $this->hourly_rate, 2);
    }

    /**
     * Scope to get running entries.
     */
    public function scopeRunning($query)
    {
        return $query->where('status', self::STATUS_RUNNING);
    }

    /**
     * Scope to get stopped entries.
     */
    public function scopeStopped($query)
    {
        return $query->where('status', self::STATUS_STOPPED);
    }

    /**
     * Scope to get pending entries.
     */
    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    /**
     * Scope to get approved entries.
     */
    public function scopeApproved($query)
    {
        return $query->where('status', self::STATUS_APPROVED);
    }

    /**
     * Scope to get rejected entries.
     */
    public function scopeRejected($query)
    {
        return $query->where('status', self::STATUS_REJECTED);
    }

    /**
     * Scope to get billable entries.
     */
    public function scopeBillable($query)
    {
        return $query->where('is_billable', true);
    }

    /**
     * Scope to get entries for a specific date range.
     */
    public function scopeDateRange($query, $startDate, $endDate)
    {
        return $query->whereBetween('date', [$startDate, $endDate]);
    }

    /**
     * Scope to get entries for a specific project.
     */
    public function scopeProject($query, $projectId)
    {
        return $query->where('project_id', $projectId);
    }
}
