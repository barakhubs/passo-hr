<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\OrganizationAdminMiddleware;
use App\Http\Middleware\PreventMultipleOrganizations;
use App\Http\Middleware\SuperAdminMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'super_admin' => SuperAdminMiddleware::class,
            'org_admin' => OrganizationAdminMiddleware::class,
            'prevent_multiple_orgs' => PreventMultipleOrganizations::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Handle PostTooLargeException with user-friendly message
        $exceptions->render(function (\Illuminate\Http\Exceptions\PostTooLargeException $e, $request) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'The uploaded file is too large.',
                    'errors' => [
                        'file' => ['The uploaded file exceeds the maximum allowed size. Please choose a smaller file.']
                    ]
                ], 413);
            }

            $maxSize = ini_get('post_max_size') ?: '10MB';
            return back()->withErrors([
                'file' => "The uploaded file is too large. Maximum allowed size is {$maxSize}. Please choose a smaller file."
            ])->withInput();
        });
    })->create();
