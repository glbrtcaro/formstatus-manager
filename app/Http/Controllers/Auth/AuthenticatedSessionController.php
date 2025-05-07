<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\AuditLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Show the login page.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('auth/login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();
        $user = auth()->user();

        /**
         * Audit login
         */
        AuditLog::create([
            'user_id' => $user->id,
            'auditable_type' => get_class($user),
            'auditable_id' => $user->id,
            'action' => Route::currentRouteAction(),
            'event' => 'login',
            'old_values' => null,
            'new_values' => [
                'id'=>$user->id,
                'name'=>$user->name,
                'role'=>'Admin',
                'email'=>$user->email
            ],
            'url' => $request->fullUrl(),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $user = auth()->user();

        /**
         * Audit logout
         */
        AuditLog::create([
            'user_id' => $user->id,
            'auditable_type' => get_class($user),
            'auditable_id' => $user->id,
            'action' => Route::currentRouteAction(),
            'event' => 'logout',
            'old_values' => null,
            'new_values' => [],
            'url' => $request->fullUrl(),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
