<?php

namespace App\Models;

use App\Traits\HasUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    use HasFactory, HasUuid;

    protected $fillable = [
        'name',
        'description',
        'status',
        'priority',
        'start_date',
        'end_date',
        'budget',
        'client',
        'color',
        'organization_id',
        'created_by',
        'project_manager_id',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'budget' => 'decimal:2',
    ];

    /**
     * Get the organization that owns the project.
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * Get the user who created the project.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the project manager.
     */
    public function projectManager(): BelongsTo
    {
        return $this->belongsTo(User::class, 'project_manager_id');
    }

    /**
     * Get the time entries for this project.
     */
    public function timeEntries(): HasMany
    {
        return $this->hasMany(TimeEntry::class);
    }

    /**
     * Get the users assigned to this project.
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_users')
            ->withPivot('role', 'assigned_at', 'assigned_by')
            ->withTimestamps();
    }

    /**
     * Get project managers.
     */
    public function managers(): BelongsToMany
    {
        return $this->users()->wherePivot('role', 'manager');
    }

    /**
     * Get project members.
     */
    public function members(): BelongsToMany
    {
        return $this->users()->wherePivot('role', 'member');
    }

    /**
     * Get project viewers.
     */
    public function viewers(): BelongsToMany
    {
        return $this->users()->wherePivot('role', 'viewer');
    }

    /**
     * Get the total time spent on this project in hours.
     */
    public function getTotalHoursAttribute(): float
    {
        $timeEntries = $this->timeEntries()
            ->whereNotNull('start_time')
            ->whereNotNull('end_time')
            ->get();

        $totalMinutes = $timeEntries->sum('duration_minutes');
        return round($totalMinutes / 60, 2);
    }

    /**
     * Get the total billable hours for this project.
     */
    public function getBillableHoursAttribute(): float
    {
        $timeEntries = $this->timeEntries()
            ->where('is_billable', true)
            ->whereNotNull('start_time')
            ->whereNotNull('end_time')
            ->get();

        $totalMinutes = $timeEntries->sum('duration_minutes');
        return round($totalMinutes / 60, 2);
    }

    /**
     * Check if the project is active.
     */
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Check if the project is overdue.
     */
    public function isOverdue(): bool
    {
        return $this->end_date && $this->end_date < now() && $this->status !== 'completed';
    }

    /**
     * Check if user is the project manager of this project.
     */
    public function isProjectManager(User $user): bool
    {
        return $this->project_manager_id === $user->id;
    }

    /**
     * Check if user can manage this project (either HR or project manager).
     */
    public function canManage(User $user): bool
    {
        return $user->isAdminOf($this->organization) || $this->isProjectManager($user);
    }

    /**
     * Get projects for a specific organization.
     */
    public function scopeForOrganization($query, $organizationId)
    {
        return $query->where('projects.organization_id', $organizationId);
    }

    /**
     * Get active projects.
     */
    public function scopeActive($query)
    {
        return $query->where('projects.status', 'active');
    }
}
