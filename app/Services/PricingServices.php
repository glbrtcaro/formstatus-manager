<?php

namespace App\Services;

use Stripe\StripeClient;
use App\Models\Customers;

class PricingServices
{
    protected StripeClient $stripe;

    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        $this->stripe = new StripeClient( config( 'cashier.secret' ) );
    }

    /**
     * Return Stripe’s graduated pricing tiers for the given subscription.
     *
     * @param Customers $customer
     * @param string    $subscriptionName
     *
     * @return array      // list of ['flat_amount', 'unit_amount', 'up_to']
     */
    public function getTiers( Customers $customer, string $subscriptionName = 'default' ): array
    {
        $sub = $customer->subscription( $subscriptionName );
        if ( !$sub ) {
            return [];
        }

        // Expand both the price *and* its tiers in one call
        $stripeSub = $this->stripe->subscriptions->retrieve(
            $sub->stripe_id,
            [
                'expand' => [
                    'items.data.price',           // gives you the Price object
                    'items.data.price.tiers',     // gives you the tiers array on that Price
                ],
            ]
        );

        $price = $stripeSub->items->data[ 0 ]->price;

        // Now $price->tiers is populated
        $tiers = $price->tiers ?? [];

        return array_map( fn ( $tier ) => [
            'up_to'       => $tier->up_to,        // null = infinite
            'unit_amount' => $tier->unit_amount,  // cents
            'flat_amount' => $tier->flat_amount,  // cents
        ], $tiers );
    }
}
