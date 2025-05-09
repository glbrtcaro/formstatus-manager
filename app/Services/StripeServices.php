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
        // 1) Guard missing Stripe customer ID
        if ( empty( $billable->stripe_id ) ) {
            Log::warning( 'Missing stripe_id when retrieving next invoice amount', [
                'billable_class' => get_class( $billable ),
                'billable_key'   => $billable->stripe_id ?? null,
            ] );
            return 0.0;
        }

        // 2) Fetch upcoming invoice, catching Stripe exceptions
        try {
            $invoice = $billable->upcomingInvoice();
        } catch ( InvalidRequestException $e ) {
            Log::warning( 'Failed to fetch upcoming invoice for amount', [
                'stripe_id' => $billable->stripe_id,
                'error'     => $e->getMessage(),
            ] );
            return 0.0;
        }

        // 3) Handle null or missing amount_due
        if ( !$invoice || !isset( $invoice->amount_due ) ) {
            Log::info( 'No upcoming invoice or missing amount_due', [
                'stripe_id' => $billable->stripe_id,
                'invoice'   => $invoice,
            ] );
            return 0.0;
        }

        // 4) Convert cents to dollars and log
        $amount = $invoice->amount_due / 100;
        Log::info( 'Next invoice amount retrieved', [
            'stripe_id' => $billable->stripe_id,
            'amount'    => $amount,
        ] );

        return $amount;
    }

    /**
     * Get the currency code for the next upcoming invoice.
     */
    public function getNextInvoiceCurrency( $billable ): string
    {
        // 1) Guard missing Stripe customer ID
        if ( empty( $billable->stripe_id ) ) {
            Log::warning( 'Missing stripe_id when retrieving next invoice currency', [
                'billable_class' => get_class( $billable ),
                'billable_key'   => $billable->stripe_id ?? null,
            ] );
            return '';
        }

        // 2) Fetch upcoming invoice, catching Stripe exceptions
        try {
            $invoice = $billable->upcomingInvoice();
        } catch ( InvalidRequestException $e ) {
            Log::warning( 'Failed to fetch upcoming invoice for currency', [
                'stripe_id' => $billable->stripe_id,
                'error'     => $e->getMessage(),
            ] );
            return '';
        }

        // 3) Handle null or missing currency
        if ( !$invoice || !isset( $invoice->currency ) ) {
            Log::info( 'No upcoming invoice or missing currency field', [
                'stripe_id' => $billable->stripe_id,
                'invoice'   => $invoice,
            ] );
            return '';
        }

        // 4) Uppercase and log
        $currency = strtoupper( $invoice->currency );
        Log::info( 'Next invoice currency retrieved', [
            'stripe_id' => $billable->stripe_id,
            'currency'  => $currency,
        ] );

        return $currency;
    }

    /**
     * Get the next invoice amount formatted with the currency symbol.
     *
     * Requires PHP’s intl extension for NumberFormatter.
     */
    public function getNextInvoiceFormattedAmount( $billable, ?string $locale = null ): ?string
    {
        // 1) Bail early if there's no Stripe customer ID
        if ( empty( $billable->stripe_id ) ) {
            Log::warning( 'Missing stripe_id on billable when formatting upcoming invoice amount', [
                'billable_class' => get_class( $billable ),
                'billable_id'    => $billable->id ?? null,
            ] );
            return null;
        }

        // 2) Attempt to fetch the upcoming invoice from Stripe
        try {
            $invoice = $billable->upcomingInvoice();
        } catch ( InvalidRequestException $e ) {
            Log::warning( 'Stripe upcomingInvoice() lookup failed', [
                'stripe_id' => $billable->stripe_id,
                'error'     => $e->getMessage(),
            ] );
            return null;
        }

        // 3) Guard against a null return or missing fields
        if ( !$invoice || !isset( $invoice->amount_due, $invoice->currency ) ) {
            Log::info( 'No upcoming invoice or missing amount/currency on upcomingInvoice()', [
                'stripe_id' => $billable->stripe_id,
                'invoice'   => $invoice,
            ] );
            return null;
        }

        // 4) Compute numeric amount and uppercase currency code
        $amount   = $invoice->amount_due / 100;
        $currency = strtoupper( $invoice->currency );

        // 5) Determine locale for formatting
        $locale    = $locale ?? config( 'app.locale', 'en_US' );
        $formatter = new NumberFormatter( $locale, NumberFormatter::CURRENCY );
        $formatted = $formatter->formatCurrency( $amount, $currency );

        // 6) Log the successful formatting
        Log::info( 'Formatted upcoming invoice amount', [
            'stripe_id'        => $billable->stripe_id,
            'amount_due'       => $amount,
            'currency'         => $currency,
            'formatted_amount' => $formatted,
            'locale'           => $locale,
        ] );

        return $formatted;
    }

    /**
     * Get the total number of forms (quantity) across all Stripe subscription items.
     *
     * @param Customers $customer
     * @param string    $name // the name of the subscription (e.g. 'default', 'main', etc.)
     *
     * @return int
     */
    public function getTotalForms( Customers $customer, string $name = 'default' ): int
    {
        try {
            $subscription = $customer->subscription( $name );
        } catch ( \Exception $e ) {
            Log::error( 'Failed to retrieve subscription', [
                'customer_id' => $customer->id,
                'name'        => $name,
                'error'       => $e->getMessage(),
            ] );
            return 0;
        }

        if ( !$subscription || $subscription->canceled() ) {
            Log::info( 'No active subscription for total forms', [
                'customer_id'  => $customer->id,
                'subscription' => $name,
            ] );
            return 0;
        }

        // If you want to sum *all* item quantities:
        $subscription->loadMissing( 'items' );
        $total = $subscription->items->sum( fn ( $item ) => $item->quantity );

        // Or, if you truly only ever use the single `quantity` column:
        // $total = (int) $subscription->quantity;

        Log::info( 'Calculated total forms', [
            'customer_id'  => $customer->id,
            'subscription' => $name,
            'total_forms'  => $total,
        ] );

        return $total;
    }
}
