<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Log;

class Form extends Model
{
    use SoftDeletes;

    protected $table = 'forms';

    /** @var array<DateTime> */
    protected $dates      = [ 'deleted_at' ];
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

    public function formChecks(): HasMany
    {
        return $this->hasMany( FormCheck::class );
    }

    /**
     * Accessor: last_check attribute.
     *
     * @return array{date?: string, status?: string, remarks?: string}
     */
    public function getLastCheckAttribute(): array
    {
        $last = $this->formChecks()
                     ->latest( 'created_at' )
                     ->first();

        if ( !$last ) {
            return [];
        }

        return [
            'date'    => simplifyDate( $last->created_at ),
            'status'  => $last->status,
            'remarks' => $last->remarks,
        ];
    }

    public function getAccountForms( $accountId = false )
    {

    }


    public function customer(): BelongsTo
    {
        return $this->belongsTo( Customers::class );
    }
}
