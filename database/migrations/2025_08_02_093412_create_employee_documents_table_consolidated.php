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
        Schema::create('employee_documents', function (Blueprint $table) {
            $table->uuid('id')->primary();

            // Foreign keys using UUIDs
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');

            $table->uuid('organization_id');
            $table->foreign('organization_id')->references('id')->on('organizations')->onDelete('cascade');

            $table->uuid('project_id')->nullable();
            $table->foreign('project_id')->references('id')->on('projects')->onDelete('cascade');

            $table->uuid('uploaded_by');
            $table->foreign('uploaded_by')->references('id')->on('users')->onDelete('cascade');

            // Document details
            $table->string('name'); // Document name/title
            $table->enum('type', ['contract', 'id', 'passport', 'resume', 'certificate', 'tax_form', 'policy', 'manual', 'report', 'invoice', 'receipt', 'other']);

            // Access control fields
            $table->enum('access_level', ['personal', 'project', 'organization'])->default('personal');
            $table->string('category')->nullable();

            // File storage
            $table->string('file_path'); // Storage path
            $table->string('file_name'); // Original filename
            $table->string('mime_type');
            $table->integer('file_size'); // in bytes

            // Additional fields
            $table->text('description')->nullable();
            $table->boolean('is_confidential')->default(false);
            $table->date('expiry_date')->nullable(); // For documents like ID, passport

            $table->timestamps();

            $table->index(['user_id', 'type']);
            $table->index(['organization_id', 'type']);
            $table->index(['access_level']);
            $table->index(['project_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('employee_documents');
    }
};
