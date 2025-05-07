<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $table      = 'settings';
    protected $primaryKey = 'option_id';
    public    $timestamps = false;

    // Mass-assignable columns
    protected $fillable = [
        'option_name',
        'option_value',
        'autoload',
    ];

    /**
     * Get an option value or return default.
     */
    public static function get(string $name, $default = null)
    {
        $opt = static::where('option_name', $name)->first();
        return $opt ? $opt->option_value : $default;
    }

    /**
     * Set (or update) an option.
     */
    public static function set(string $name, $value, string $autoload = 'no')
    {
        return static::updateOrCreate(
            ['option_name' => $name],
            ['option_value' => (string)$value, 'autoload' => $autoload]
        );
    }

    /**
     * All audit logs for this model.
     */
    public function auditLogs()
    {
        return $this->morphMany( AuditLog::class, 'auditable');
    }
}
