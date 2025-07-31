<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('time_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('organization_id')->constrained()->onDelete('cascade');
            $table->string('task_title');
            $table->text('description')->nullable();
            $table->string('project')->nullable(); // Optional project categorization
            $table->date('date');
            $table->time('start_time');
            $table->time('end_time')->nullable(); // Null if still running
            $table->integer('duration_minutes')->nullable(); // Calculated duration in minutes
            $table->boolean('is_billable')->default(false);
            $table->decimal('hourly_rate', 8, 2)->nullable();
            $table->enum('status', ['running', 'stopped', 'approved', 'rejected'])->default('stopped');
            $table->timestamps();

            $table->index(['user_id', 'date']);
            $table->index(['organization_id', 'date']);
            $table->index(['user_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('time_entries');
    }
};
