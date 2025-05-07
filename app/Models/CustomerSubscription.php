<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerSubscription extends Model
{
    protected $table = 'subscriptions';

    protected $fillable
        = [
            'user_id',
            'type',
            'stripe_id',
            'stripe_status',
            'stripe_price',
            'trial_start',
            'trial_end',
        ];

    public function customer()
    {
        return $this->belongsTo( Customers::class, 'user_id' );
    }
}
