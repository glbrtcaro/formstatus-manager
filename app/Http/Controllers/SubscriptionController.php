<?php

namespace App\Http\Controllers;

use App\Http\Resources\CustomerResource;
use App\Models\Customers;
use App\Services\StripeServices;
use App\Services\StripeInvoiceServices;
use App\Services\PricingServices;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SubscriptionController extends Controller
{
    protected StripeServices        $stripeServices;
    protected StripeInvoiceServices $stripeInvoiceServices;
    protected PricingServices       $pricingServices;

    /**
     * Inject the StripeCatalog via the constructor.
     */
    public function __construct( StripeServices $stripeServices, StripeInvoiceServices $stripeInvoiceServices, PricingServices $pricingServices )
    {
        $this->stripeServices        = $stripeServices;
        $this->stripeInvoiceServices = $stripeInvoiceServices;
        $this->pricingServices       = $pricingServices;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store( Request $request )
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show( string $id )
    {
        // 1) Fetch the Billable model
        $customerModel = Customers::findOrFail( $id );

        // 2) Load the local Cashier subscription row
        $cashierSub = $customerModel->subscription( 'default' );
        if ( !$cashierSub ) {
            abort( 404, 'No subscription found.' );
        }

        // 3) Grab the plain Stripe subscription ID
        $stripeSubId = $cashierSub->stripe_id;

        // 4) Use your service (which internally does Cashier::stripe()) to get items
        $items = $this->stripeServices
            ->getSubscriptionProductNames( $stripeSubId );

        $start = $this->stripeServices->getSubscriptionStartDate( $cashierSub );

        // get upcoming invoices
        $upcomingInvoice = $this->stripeInvoiceServices->getUpcomingInvoice( $customerModel );

        // 5) Assemble everything into arrays/scalars only
        $subscriptionPayload = [
            'id'            => $stripeSubId,
            'status'        => $cashierSub->stripe_status,
            'start_date'    => $start,
            'invoice'       => [
                'next_invoice_date'   => $this->stripeServices->getNextInvoiceDate( $customerModel ),
                'next_invoice_amount' => $this->stripeServices->getNextInvoiceFormattedAmount( $customerModel, "en_US" ),
                'my_invoices'         => $this->stripeInvoiceServices->invoicesForSubscription( $customerModel ),
            ],
            'product_names' => array_column( $items, 'name' ),
            'quantity'      => $this->stripeServices->getTotalForms( $customerModel ),
            'items'         => $items,
        ];

        // 6) Render with Inertia
        return Inertia::render( 'Subscription/Details', [
            'customer'         => ( new CustomerResource( $customerModel ) )
                ->toArray( request() ),
            'subscription'     => $subscriptionPayload,
            'upcoming_invoice' => $upcomingInvoice,
            'tiers'            => $this->pricingServices->getTiers( $customerModel ),
        ] );
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit( string $id )
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update( Request $request, string $id )
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy( string $id )
    {
        //
    }
}
