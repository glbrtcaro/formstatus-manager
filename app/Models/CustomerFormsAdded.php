<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerFormsAdded extends Model
{
    //protected $connection = 'formstatus';
    protected $table = 'user_forms_addeds';
    protected $primaryKey = 'id';

    // Define the relationship with the CustomerAccount model
    public function customerAccounts()
    {
        return $this->belongsTo(CustomerAccounts::class, 'account_id', 'id');
    }

}
