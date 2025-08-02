<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        $user = $request->user();
        $userWithRole = null;

        if ($user) {
            $userWithRole = $user->toArray();

            // Get user's role in current organization
            $currentOrganization = $user->currentOrganization();
            if ($currentOrganization) {
                $userOrganization = $user->organizations()->where('organization_id', $currentOrganization->id)->first();
                if ($userOrganization) {
                    $userWithRole['role'] = $userOrganization->pivot->role;
                    $userWithRole['current_organization'] = $currentOrganization->only(['id', 'name', 'slug']);
                }

                // Get assigned projects for project manager functionality
                $assignedProjects = $user->assignedProjects()
                    ->where('organization_id', $currentOrganization->id)
                    ->get(['id', 'name']);
                $userWithRole['assigned_projects'] = $assignedProjects->toArray();
            }
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $userWithRole,
            ],
            'ziggy' => fn(): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
