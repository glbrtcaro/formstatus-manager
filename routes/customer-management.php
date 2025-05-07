<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CustomerManagementController;
use App\Http\Controllers\SubscriptionController;

Route::middleware( [ 'auth', 'verified' ] )
     ->prefix( 'customer-management' )
     ->name( 'customer-management.' )
     ->whereNumber( 'id' )
     ->group( function () {
         // GET  /customer-management
         // Name: customer-management.index
         Route::get( '/', [ CustomerManagementController::class, 'index' ] )
              ->name( 'index' );

         // GET  /customer-management/create
         // Name: customer-management.create
         Route::get( '/create', [ CustomerManagementController::class, 'create' ] )
              ->name( 'create' );

         // POST /customer-management
         // Name: customer-management.store
         Route::post( '/', [ CustomerManagementController::class, 'store' ] )
              ->name( 'store' );

         // GET  /customer-management/{id}
         // Name: customer-management.show
         Route::get( '/{id}', [ CustomerManagementController::class, 'show' ] )
              ->name( 'show' );

         // GET  /customer-management/{id}/edit
         // Name: customer-management.edit
         Route::get( '/{id}/edit', [ CustomerManagementController::class, 'edit' ] )
              ->name( 'edit' );

         // PATCH /customer-management/{id}
         // Name: customer-management.update
         Route::patch( '/{id}', [ CustomerManagementController::class, 'update' ] )
              ->name( 'update' );

         // DELETE /customer-management/{id}
         // Name: customer-management.destroy
         Route::delete( '/{id}', [ CustomerManagementController::class, 'destroy' ] )
              ->name( 'destroy' );

         // POST   /customer-management/{id}
         // Name: customer-management.update_customer_trial_settings
         Route::post( '/{id}', [ CustomerManagementController::class, 'update_customer_trial_settings' ] )
              ->name( 'update_customer_trial_settings' );

         // GET /customer-management/{id}/subscription
         // Name: customer-management.subscription.show
         Route::get( '/{id}/subscription', [ SubscriptionController::class, 'show' ] )
              ->name( 'subscription.show' );
     } );
