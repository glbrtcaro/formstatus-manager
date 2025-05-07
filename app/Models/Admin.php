<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Admin extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $table = 'admins';

    protected $fillable
        = [
            'name',
            'email',
            'password',
        ];

    public $timestamps = true;

    protected $casts
        = [
            'email_verified_at' => 'datetime',
        ];

    protected $hidden
        = [
            'password',
            'remember_token',
        ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
        ];
    }

    /**
     * All audit logs for this model.
     */
    public function auditLogs()
    {
        return $this->morphMany( AuditLog::class, 'auditable');
    }
}
