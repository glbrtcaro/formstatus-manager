<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $fillable = [
        'user_id',
        'auditable_type',
        'auditable_id',
        'action',
        'event',
        'old_values',
        'new_values',
        'url',
        'ip_address',
        'user_agent',
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
    ];

    /**
     * Polymorphic relation back to the audited model.
     */
    public function auditable()
    {
        return $this->morphTo();
    }

    /**
     * (Optional) Relation to the actor.
     */
    public function admin()
    {
        return $this->belongsTo(Admin::class);
    }
}
