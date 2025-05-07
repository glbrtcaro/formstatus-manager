<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Form extends Model
{
    protected $table      = 'forms';
    protected $primaryKey = 'id';
    protected $fillable
                          = [
            'title',
            'url',
            'domain',
            'status',
            'heartbeat',
            'notify_emails'
        ];
    protected $attributes
                          = [
            'heartbeat' => 0,
            'status'    => 1
        ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo( Customers::class );
    }
}
