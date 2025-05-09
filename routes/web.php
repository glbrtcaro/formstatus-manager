<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\CustomerManagementController;

Route::get( '/', function () {
    return Inertia::render( 'dashboard' );
} )->name( 'home' );

Route::middleware( [ 'auth', 'verified' ] )->group( function () {

    Route::get( 'dashboard', function () {
        return Inertia::render( 'dashboard' );
    } )->name( 'dashboard' );
} );

require __DIR__ . '/customer-management.php';
require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
