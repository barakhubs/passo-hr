<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TimeEntry extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'organization_id',
        'task_title',
        'description',
        'project',
        'date',
        'start_time',
        'end_time',
        'duration_minutes',
        'is_billable',
        'hourly_rate',
        'status',
    ];

    protected $casts = [
        'date' => 'date',
        'start_time' => 'datetime',
        'end_time' => 'datetime',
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
     * Check if the time entry is currently running.
     */
    public function isRunning(): bool
    {
        return $this->status === 'running';
    }

    /**
     * Check if the time entry is stopped.
     */
    public function isStopped(): bool
    {
        return $this->status === 'stopped';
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
            'status' => 'running',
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
            'status' => 'stopped',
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
        return $query->where('status', 'running');
    }

    /**
     * Scope to get stopped entries.
     */
    public function scopeStopped($query)
    {
        return $query->where('status', 'stopped');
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
    public function scopeProject($query, $project)
    {
        return $query->where('project', $project);
    }
}
