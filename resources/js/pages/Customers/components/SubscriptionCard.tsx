'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { CustomerTypes } from '@/types';
import { AlertDialogComponent } from '@/components/AlertDialog';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';

interface SubscriptionCardProps
{
    customer: CustomerTypes;
    /** Disable all subscription actions */
    disable?: boolean;
    /** Called when the user confirms cancellation */
    onCancel: () => void;
}

export function SubscriptionCard({
    customer,
    disable = false,
    onCancel
}: SubscriptionCardProps) {
    const formatDate = (dateStr?: string) =>
        dateStr ? new Date(dateStr).toLocaleDateString('en-CA') : '—';

    return (
        <Card className={disable ? 'opacity-50' : ''} >
            <CardHeader >
                <CardTitle >Subscription</CardTitle >
            </CardHeader >
            <CardContent className="space-y-2" >
                {/* Each row is now a flex container to push title left and value right */}
                <div className="flex justify-between items-center" >
                    <span className="font-medium" >Status:</span >
                    <span className="text-gray-600" >{customer.stripe_status}</span >
                </div >
                <div className="flex justify-between items-center" >
                    <span className="font-medium" >Stripe ID:</span >
                    <span className="text-gray-600" >{customer.stripe_id ?? '--'}</span >
                </div >
                <div className="flex justify-between items-center" >
                    <span className="font-medium" >Plan:</span >
                    <span className="text-gray-600" >{customer.stripe_price ?? '--'}</span >
                </div >
                <div className="flex justify-between items-center" >
                    <span className="font-medium" >Trial Ends:</span >
                    <span className="text-gray-600" >{formatDate(customer.trial_ends_at)}</span >
                </div >
                <div className="flex justify-between items-center" >
                    <span className="font-medium" >Forms Used:</span >
                    <span className="text-gray-600" >{customer.forms_added} / {customer.trial_form_limit}</span >
                </div >
                <div className="flex justify-between items-center" >
                    <span className="font-medium" >Overage Allowed:</span >
                    <span className="text-gray-600" >{customer.can_exceed_trial_limit ? 'Yes' : 'No'}</span >
                </div >

                {/* Keep the cancel button right-aligned */}
                <div className="flex justify-end mt-6 space-x-2" >
                    <Button asChild >
                        <Link href={route('customer-management.subscription.show', { id: customer.id })} >View Details</Link >
                    </Button >
                    <AlertDialogComponent
                        onConfirm={onCancel}
                        buttonVariant="destructive"
                        buttonTriggerDisable={disable}
                        triggerText="Cancel Subscription"
                        title="Confirm Cancellation"
                        description="Are you sure you want to cancel this subscription? This action cannot be undone."
                        confirmText="Confirm Cancel"
                        cancelText="Keep Subscription"
                    />
                </div >
            </CardContent >
        </Card >
    );
}
