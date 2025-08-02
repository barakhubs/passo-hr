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
        Schema::create('organization_users', function (Blueprint $table) {
            $table->uuid('id')->primary();

            // Foreign keys using UUIDs
            $table->uuid('organization_id');
            $table->foreign('organization_id')->references('id')->on('organizations')->onDelete('cascade');

            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');

            // Role and permissions
            $table->string('role')->default('member'); // member, admin (super-admin manages SaaS, not orgs)
            $table->timestamp('joined_at')->useCurrent();
            $table->uuid('invited_by')->nullable();
            $table->foreign('invited_by')->references('id')->on('users')->onDelete('set null');

            // Status
            $table->enum('status', ['active', 'inactive', 'suspended'])->default('active');

            $table->timestamps();

            // Ensure unique user-organization pairs
            $table->unique(['organization_id', 'user_id']);
            $table->index(['user_id']);
            $table->index(['role']);
            $table->index(['status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('organization_users');
    }
};
