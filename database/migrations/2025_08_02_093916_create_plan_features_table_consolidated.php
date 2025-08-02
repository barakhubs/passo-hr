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
        Schema::create('plan_features', function (Blueprint $table) {
            $table->uuid('id')->primary();

            // Foreign key using UUID
            $table->uuid('plan_id');
            $table->foreign('plan_id')->references('id')->on('plans')->onDelete('cascade');

            // Feature details
            $table->string('slug'); // e.g., 'time_tracking', 'document_management'
            $table->string('name'); // Human readable name
            $table->text('description')->nullable();
            $table->enum('type', ['boolean', 'numeric', 'text'])->default('boolean');
            $table->string('value')->nullable(); // For numeric limits or text values
            $table->boolean('is_enabled')->default(true);

            $table->timestamps();

            $table->unique(['plan_id', 'slug']);
            $table->index(['slug']);
            $table->index(['is_enabled']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plan_features');
    }
};
