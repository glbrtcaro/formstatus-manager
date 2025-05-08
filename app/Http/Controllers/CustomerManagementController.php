<?php

namespace App\Http\Controllers;

use App\Http\Resources\CustomerResource;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Models\Customers;

class CustomerManagementController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $customers         = Customers::with( [ 'customerAccounts', 'customerFormsAdded' ] )->get();
        $customersResource = CustomerResource::collection( $customers );

        return Inertia::render( 'Customers/Index', [
            'customers' => $customersResource->toArray( request() ),
            'flash'     => [
                'success' => session( 'success' ),
                'errors'  => session( 'errors' ),
            ]
        ] );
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
        $customer = Customers::with( [
            'customerAccounts',
            'customerFormsAdded',
            'form' => function ( $q ) {
                $q->withMax( 'formChecks', 'created_at' )
                  ->orderByDesc( 'form_checks_max_created_at' );
            },
            'form.formChecks' ] )->findOrFail( $id );
        $customer = new CustomerResource( $customer );

        $disableTrialSettings      = $customer->subscribed( 'default' ) || is_null( $customer->email_verified_at );
        $disableSubscriptionButton = !$customer->subscribed( 'default' );

        return Inertia::render( 'Customers/Show', [
            'customer'                  => $customer->toArray( request() ),
            'disableTrialSettings'      => $disableTrialSettings,
            'disableSubscriptionButton' => $disableSubscriptionButton,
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

    /**
     * Update customer individual trial settings
     */
    public function update_customer_trial_settings( Request $request, string $id )
    {
        $customer = Customers::findOrFail( $id );
        $user     = $request->user();

        try {
            // 1) Validate only the trial fields
            $data = $request->validate( [
                'trial_ends_at'          => [ 'nullable', 'date' ],
                'trial_form_limit'       => [ 'required', 'integer', 'min:0' ],
                'trial_days'             => [ 'required', 'integer', 'min:0' ],
                'can_exceed_trial_limit' => [ 'required', 'boolean' ],
            ] );

            // 2) Capture old values
            $oldValues = [
                'trial_ends_at'          => $customer->trial_ends_at,
                'trial_form_limit'       => $customer->trial_form_limit,
                'trial_days'             => $customer->trial_days,
                'can_exceed_trial_limit' => $customer->can_exceed_trial_limit,
            ];

            // 3) Perform update
            $customer->update( $data );

            // 4) Audit
            AuditLog::create( [
                'user_id'        => $user->id,
                'auditable_type' => get_class( $customer ),
                'auditable_id'   => $customer->id,
                'action'         => Route::currentRouteAction(),
                'event'          => 'Update trial settings for ' . $customer->name,
                'old_values'     => $oldValues,
                'new_values'     => $data,
                'url'            => $request->fullUrl(),
                'ip_address'     => $request->ip(),
                'user_agent'     => $request->userAgent(),
            ] );

            // 5) Redirect back with success
            return redirect()
                ->route( 'customer-management.show', $customer->id )
                ->with( [
                    'flash' => [
                        'success' => 'Trial settings updated successfully.',
                    ],
                ] );

        } catch ( \Illuminate\Validation\ValidationException $e ) {
            // Let Laravel handle flashing validation errors normally,
            // but also ensure they're part of our `flash.errors` if you want:
            return redirect()
                ->back()
                ->withErrors( $e->validator )       // standard errors bag
                ->with( [
                    'flash' => [
                        'error'  => 'Please correct the errors below.',
                        'errors' => $e->validator->errors()->all(),
                    ],
                ] );
        } catch ( \Exception $e ) {
            // Any other exception: flash its message
            return redirect()
                ->route( 'customer-management.show', $customer->id )
                ->with( [
                    'flash' => [
                        'error' => 'Failed to update trial settings: ' . $e->getMessage(),
                    ],
                ] );
        }
    }
}
