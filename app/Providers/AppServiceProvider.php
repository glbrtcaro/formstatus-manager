<?php

namespace App\Providers;

use App\Services\StripeServices;
use App\Services\StripeInvoiceServices;
use App\Services\PricingServices;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton( StripeServices::class, function ( $app ) {
            return new StripeServices();
        } );

        $this->app->singleton( StripeInvoiceServices::class, function ( $app ) {
            return new StripeInvoiceServices();
        } );

        $this->app->singleton( PricingServices::class, function ( $app ) {
            return new PricingServices();
        } );
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
