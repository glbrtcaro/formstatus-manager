<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Notifications\Notifiable;
use Laravel\Cashier\Billable;
use Laravel\Cashier\Subscription as CashierSubscription;
use Carbon\Carbon;

class Customers extends Model
{
    use Notifiable, Billable;

    // Use the formstatus app db connection
    // protected $connection = 'formstatus';
    protected $primaryKey = 'id';
    // Define the custom table name
    protected $table = 'users'; // Table name is 'users', but the model is Customers

    protected $fillable
        = [
            'name',
            'email',
            'password',
            'stripe_id',
            'stripe_subscription_id',
            'trial_ends_at',
            'trial_form_limit',
            'trial_days',
            'can_exceed_trial_limit',
        ];

    protected $hidden
        = [
            'password',
            'remember_token',
            'pm_type',
            'pm_last_four',
        ];

    // Define the relationship with the CustomerAccount model
    public function customerAccounts()
    {
        return $this->hasMany( CustomerAccounts::class, 'user_id', 'id' );
    }

    // Define the relationship with the CustomerFormAdded model through the CustomerAccount model
    public function customerFormsAdded()
    {
        return $this->hasManyThrough(
            CustomerFormsAdded::class,
            CustomerAccounts::class,
            'user_id',
            'account_id',
            'id',
            'id' );
    }

    /**
     * Get customers current price plan
     *
     * @return string
     */
    public function getPlanAttribute(): string
    {
        if ( $this->subscription( 'default' ) ) {
            $sub = $this->subscription( 'default' );

            return $sub->stripe_price;
        }

        return "";
    }

    /**
     * Get customer current stripe status
     *
     * @return string
     */
    public function getStripeStatusAttribute(): string
    {
        if ( $this->subscription( 'default' ) ) {
            $sub = $this->subscription( 'default' );

            return $sub->stripe_status;
        }

        return "No Subscription";
    }

    /**
     * Get the customer's current status
     *
     * @return string
     */
    public function getStatusAttribute(): string
    {
        if ( empty( $this->email_verified_at ) ) {
            return 'Not Verified';
        }

        if ( !empty( $this->email_verified_at ) && empty( $this->trial_ends_at ) && !$this->subscribed( 'default' ) ) {
            return 'Expired Trial';
        }

        // Subscribed: must have an *active* Cashier subscription on the default name
        $sub = $this->subscription( 'default' );
        if ( $sub ) {
            if ( $sub->canceled() ) {
                return 'Cancelled Subscription';
            }
            if ( $sub->onGracePeriod() ) {
                return 'Grace Period';
            }
            return 'Subscribed';
        }

        $now       = Carbon::now();
        $trialEnds = Carbon::parse( $this->trial_ends_at );

        // Still with trial window
        if ( $now->lte( $trialEnds ) ) {
            return 'Trial';
        }

        // Trial over, but override flag on
        if ( $this->can_exceed_trial_limit ) {
            return 'Trial Override';
        }

        // Trial over no subscription, no override
        return 'Trial Ended';
    }

    /**
     * Override Cashier's subscriptions relation so it uses user_id
     */
    public function subscriptions()
    {
        return $this->hasMany(
            CashierSubscription::class,
            'user_id',
            'id'
        );
    }

    /**
     * All audit logs for this model.
     */
    public function auditLogs()
    {
        return $this->morphMany( AuditLog::class, 'auditable' );
    }

    public function form(): HasMany
    {
        return $this->hasMany( Form::class, 'user_id', 'id' );
    }

}
