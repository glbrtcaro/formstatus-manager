<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StripeSubscriptionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray( Request $request ): array
    {
        return [
            'id'            => $this->id,
            'status'        => $this->status,
            // Ensure these are plain arrays, not Collections
            'product_names' => $this->items->map( fn ( $item ) => $item->price->product->name )->all(),
            'items'         => $this->items->map( fn ( $item ) => [
                'id'          => $item->id,
                'name'        => $item->price->product->name,
                'quantity'    => $item->quantity,
                'unit_amount' => $item->price->unit_amount,
            ] )->all(),
        ];
    }
}
