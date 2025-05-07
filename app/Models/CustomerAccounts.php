<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerAccounts extends Model
{
    //protected $connection = 'formstatus';
    protected $table = 'accounts';
    protected $primaryKey = 'id';

    // Define the relationship with the Customer model
    public function customer()
    {
        return $this->belongsTo(Customers::class, 'user_id', 'id');
    }

    // Define the relationship with the CustomerFormAdded model
    public function customerFormsAdded()
    {
        return $this->hasMany(CustomerFormsAdded::class, 'account_id', 'id');
    }

}
