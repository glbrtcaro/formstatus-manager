<?php

namespace App\Services;

use App\Models\Customers;
use Illuminate\Support\Facades\Log;
use Stripe\Exception\InvalidRequestException;
use Stripe\Invoice as StripeInvoice;
use Laravel\Cashier\Invoice as CashierInvoice;
use Carbon\Carbon;

class StripeInvoiceServices
{
    /**
     * Fetch all Stripe invoices for a given user.
     *
     * @param Customers $customer
     *
     * @return \Illuminate\Support\Collection|CashierInvoice[]
     */
    public function allInvoicesForUser( Customers $customer )
    {
        // Uses Cashier’s built-in helper
        return $customer->invoices();
    }

    /**
     * Fetch invoices for a specific subscription of the user.
     *
     * @param Customers $customer
     * @param string    $subscriptionName
     *
     * @return \Illuminate\Support\Collection|CashierInvoice[]
     */
    public function invoicesForSubscription( Customers $customer, string $subscriptionName = 'default' )
    {
        $subscription = $customer->subscription( $subscriptionName );

        if ( !$subscription ) {
            return [ 'id' => [] ];
        }

        // 1) collect & filter
        $collection = $customer->invoices()
                               ->filter( fn ( CashierInvoice $inv ) => $inv->subscription === $subscription->stripe_id )
                               ->map( fn ( CashierInvoice $inv ) => [
                                   'id'             => $inv->id,
                                   'number'         => $inv->number,
                                   'total'          => $inv->total(),
                                   'amount_paid'    => $inv->amount_paid, // cents
                                   'amount_due'     => $inv->amount_due,
                                   'currency'       => $inv->currency,
                                   'billing_reason' => $inv->billing_reason,
                                   'due_date'       => $inv->due_date?->toIso8601String(),
                                   'created_at'     => $inv->date()->toIso8601String(),
                                   'status'         => $inv->status,
                                   'invoice_pdf'    => $inv->invoice_pdf,
                               ] );

        // 2) re-index as 0,1,2…
        return array_values( $collection->toArray() );
    }

    /**
     * (Optional) Direct Stripe API call for more filtering/control.
     *
     * @param Customers $customer
     * @param string    $subscriptionId
     * @param int       $limit
     *
     * @return \Illuminate\Support\Collection|\Stripe\Invoice[]
     */
    public function stripeApiInvoices( Customers $customer, string $subscriptionId, int $limit = 12 )
    {
        //\Stripe\Stripe::setApiKey( config( 'cashier.secret' ) );

        $list = StripeInvoice::all( [
            'customer'     => $customer->stripe_id,
            'subscription' => $subscriptionId,
            'limit'        => $limit,
        ] );

        return collect( $list->data );
    }

    /**
     * Fetch and format the upcoming Stripe invoice preview for a user.
     *
     * @param User   $user
     * @param string $subscriptionName // e.g. 'default'
     *
     * @return array|null
     */
    public function getUpcomingInvoice( Customers $customer, string $subscriptionName = 'default' ): ?array
    {
        $subscription = $customer->subscription( $subscriptionName );
        if ( !$subscription || $subscription->canceled() ) {
            return null;
        }

        try {
            // fetch the full upcoming invoice with auto-paging
            $upcoming = StripeInvoice::upcoming(
                [
                    'customer'     => $customer->stripe_id,
                    'subscription' => $subscription->stripe_id,
                ],
                [ 'api_key' => config( 'cashier.secret' ) ]
            );
        } catch ( InvalidRequestException $e ) {
            Log::warning( 'Stripe subscription not found', [
                'subscription_id' => $subscription->stripe_id,
                'error'           => $e->getMessage(),
            ] );

            return null;
        }

        if ( !$upcoming ) {
            return null;
        }

        // pull every line item
        $allRaw = iterator_to_array( $upcoming->lines->autoPagingIterator() );

        // map to your shape
        $mapped = collect( $allRaw )->map( fn ( $line ) => [
            'id'               => $line->id,
            'description'      => $line->description,
            'quantity'         => $line->quantity,
            'unit_price'       => $line->quantity > 0
                ? ( $line->amount / $line->quantity ) / 100
                : 0,
            'amount'           => $line->amount / 100,
            'amount_formatted' => sprintf(
                '%s$%.2f',
                $line->amount < 0 ? '-' : '',
                abs( $line->amount ) / 100
            ),
            'periodStart'      => $line->period->start,
            'periodEnd'        => $line->period->end,
        ] );

        // partition into proration lines vs pricing lines
        [ $prorationLines, $pricingLines ]
            = $mapped->partition( fn ( $l ) => str_starts_with( $l[ 'description' ], 'Remaining' ) ||
                                               str_starts_with( $l[ 'description' ], 'Unused' )
        );

        return [
            'period'         => Carbon::createFromTimestamp( $upcoming->period_start )
                                      ->format( 'M j, Y' )
                                . ' – ' .
                                Carbon::createFromTimestamp( $upcoming->period_end )
                                      ->format( 'M j, Y' ),
            'prorationLines' => $prorationLines->values()->toArray(),
            'pricingLines'   => $pricingLines->values()->toArray(),
            'subtotal'       => $upcoming->subtotal / 100,
            'total'          => $upcoming->total / 100,
            'amount_due'     => $upcoming->amount_due / 100,
        ];
    }
}
