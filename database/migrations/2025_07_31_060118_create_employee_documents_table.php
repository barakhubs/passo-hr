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
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('organization_id')->constrained()->onDelete('cascade');
            $table->string('name'); // Document name/title
            $table->enum('type', ['contract', 'id', 'passport', 'resume', 'certificate', 'tax_form', 'other']);
            $table->string('file_path'); // Storage path
            $table->string('file_name'); // Original filename
            $table->string('mime_type');
            $table->integer('file_size'); // in bytes
            $table->foreignId('uploaded_by')->constrained('users')->onDelete('cascade');
            $table->text('description')->nullable();
            $table->boolean('is_confidential')->default(false);
            $table->date('expiry_date')->nullable(); // For documents like ID, passport
            $table->timestamps();

            $table->index(['user_id', 'type']);
            $table->index(['organization_id', 'type']);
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
