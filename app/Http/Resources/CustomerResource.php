<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CustomerResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray( Request $request ): array
    {
        return [
            'id'                     => $this->id,
            'name'                   => $this->name,
            'email'                  => $this->email,
            'email_verified_at'      => $this->email_verified_at,
            'created_at'             => $this->created_at,
            'trial_ends_at'          => $this->trial_ends_at,
            'trial_form_limit'       => $this->trial_form_limit,
            'trial_days'             => $this->trial_days,
            'can_exceed_trial_limit' => $this->can_exceed_trial_limit,
            'status'                 => $this->status,
            'forms_added'            => $this->whenLoaded( 'customerFormsAdded', function () {
                return $this->customerFormsAdded->first()->forms_added ?? 0;
            }, 0 ),
            'forms'                  => FormResource::collection( $this->whenLoaded( 'form', $this->form ) ),
            'stripe_id'              => $this->stripe_id,
            'stripe_price'           => $this->plan,
            'stripe_status'          => $this->stripe_status,
        ];
    }
}
