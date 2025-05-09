<?php

namespace App\Services;

use App\Models\Customers;
use Illuminate\Support\Facades\Log;
use Laravel\Cashier\Cashier;
use Laravel\Cashier\Subscription as CashierSubscription;
use Carbon\Carbon;
use NumberFormatter;
use Stripe\Exception\InvalidRequestException;

class StripeServices
{

    /**
     * Fetch line-items & product details for a given Stripe subscription ID.
     */
    public function getSubscriptionProductNames( string $stripeSubscriptionId ): array
    {
        // Initialize Stripe client via Cashier
        $stripe = Cashier::stripe();

        try {
            // Attempt to retrieve the subscription and expand its product details
            $sub = $stripe->subscriptions->retrieve( $stripeSubscriptionId, [
                'expand' => [ 'items.data.price.product' ],
            ] );

        } catch ( InvalidRequestException $e ) {
            // Log a warning if Stripe can't find the subscription
            Log::warning( 'Stripe subscription not found', [
                'subscription_id' => $stripeSubscriptionId,
                'error'           => $e->getMessage(),
            ] );

            // Return an empty array so callers can handle “no items” gracefully
            return [];
        }

        return collect( $sub->items->data )
            ->map( fn ( $item ) => [
                'id'          => $item->id,
                'name'        => $item->price->product->name,
                'quantity'    => $item->quantity,
                'unit_amount' => $item->price->unit_amount,
            ] )
            ->all();
    }

    /**
     * Get the local subscription's start date.
     */
    public function getSubscriptionStartDate( CashierSubscription $subscription ): string
    {
        // Uses the `created_at` timestamp from your subscriptions table
        return $subscription
            ->created_at
            ->toDateString();
    }

    /**
     * Get the date of the next upcoming invoice for a billable model.
     */
    public function getNextInvoiceDate( $billable ): ?string
    {
        try {
            // Attempt to fetch the upcoming invoice
            $invoice = $billable->upcomingInvoice();
        } catch ( InvalidRequestException $e ) {
            // Log when Stripe lookup fails
            Log::warning( 'Failed to retrieve upcoming invoice', [
                'billable_id' => $billable->stripe_id,
                'error'       => $e->getMessage(),
            ] );
            return null;
        }

        // Log and bail if there really is no upcoming invoice
        if ( !$invoice || !isset( $invoice->period_end ) ) {
            Log::info( 'No upcoming invoice available', [
                'billable_id' => $billable->stripe_id,
            ] );
            return null;
        }

        // Convert period_end timestamp to a Y-m-d string
        $nextInvoiceDate = Carbon::createFromTimestamp( $invoice->period_end )
                                 ->toDateString();

        // Log the successfully retrieved next invoice date
        Log::info( 'Next invoice date retrieved', [
            'billable_id'       => $billable->stripe_id,
            'next_invoice_date' => $nextInvoiceDate,
        ] );

        return $nextInvoiceDate;
    }

    /**
     * Get the total amount due on the next upcoming invoice.
     */
    public function getNextInvoiceAmount( $billable ): float
    {
        // ① Retrieve the upcoming Stripe Invoice via Cashier’s helper
        $invoice = $billable->upcomingInvoice();

        // ② Stripe returns `amount_due` in cents; convert to decimal string
        return $invoice->amount_due / 100;
    }

    /**
     * Get the currency code for the next upcoming invoice.
     */
    public function getNextInvoiceCurrency( $billable ): string
    {
        $invoice = $billable->upcomingInvoice();
        return strtoupper( $invoice->currency );
    }

    /**
     * Get the next invoice amount formatted with the currency symbol.
     *
     * Requires PHP’s intl extension for NumberFormatter.
     */
    public function getNextInvoiceFormattedAmount( $billable, ?string $locale = null ): string
    {
        $invoice  = $billable->upcomingInvoice();
        $amount   = $invoice->amount_due / 100;
        $currency = strtoupper( $invoice->currency );

        // Determine locale (e.g. "en_US" or "fil_PH")
        $locale = $locale ?? config( 'app.locale', 'en_US' );

        $formatter = new NumberFormatter( $locale, NumberFormatter::CURRENCY );

        return $formatter->formatCurrency( $amount, $currency );
    }

    /**
     * Get the total number of forms (quantity) across all Stripe subscription items.
     *
     * @param Customers $customer
     * @param string    $name // the name of the subscription (e.g. 'default', 'main', etc.)
     *
     * @return int
     */
    public function getTotalForms( $customer, string $name = 'default' ): int
    {
        // 1. Retrieve the Cashier Subscription model
        $subscription = $customer->subscription( $name );

        // 2. Return 0 if there's no active subscription
        if ( !$subscription || $subscription->canceled() ) {
            return 0;
        }

        // 3. Ensure the 'items' relationship is loaded (populated via Stripe webhooks)
        $subscription->loadMissing( 'items' );

        // 4. Return the aggregate quantity Stripe/Cashier stored
        return (int)$subscription->quantity;
    }
}
