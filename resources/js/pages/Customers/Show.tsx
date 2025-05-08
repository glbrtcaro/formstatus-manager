'use client';

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, IFlashMessage, CustomerTypes } from '@/types';
import { Head } from '@inertiajs/react';
import { StatusBadge } from '@/pages/Customers/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Inertia } from '@inertiajs/inertia';
import * as React from 'react';
import { TrialSettings } from '@/pages/Customers/components/TrialSettings';
import { SubscriptionCard } from '@/pages/Customers/components/SubscriptionCard';
import { ProfileCard } from '@/pages/Customers/components/ProfileCard';
import { AlertDialogComponent } from '@/components/AlertDialog';
import { Separator } from '@/components/ui/separator';
import { FormTable } from '@/pages/Customers/Partials/FormTable';

interface Props
{
    customer: CustomerTypes;
    flash: IFlashMessage;
    /** Disable trial settings inputs and save button */
    disableTrialSettings?: boolean;
    disableSubscriptionButton?: boolean;
}

export default function CustomerShow({
    customer,
    disableTrialSettings = false,
    disableSubscriptionButton = false,
    flash
}: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Customer Management', href: '/customer-management' },
        { title: customer.name, href: `/customer-management/${customer.id}` }
    ];

    // Cancel subscription handler
    const handleCancelSubscription = () => {
        if (confirm('Are you sure you want to cancel this subscription?')) {
            Inertia.delete(`/customer-management/${customer.id}/subscription`, {
                preserveScroll: true
            });
        }
    };

    const handleEdit = () => {
        Inertia.get(`/customer-management/${customer.id}/edit`);
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this customer?')) {
            Inertia.delete(`/customer-management/${customer.id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs} >
            <Head title={`Customer: ${customer.name}`} />

            <div className="space-y-6 px-6 py-6" >
                {flash?.success && <div className="alert-success" >{flash?.success}</div >}
                {flash?.error && <div className="alert-error" >{flash?.error}</div >}
                {flash?.errors && flash.errors.length > 0 && (
                    <ul className="alert-error-list" >
                        {flash.errors.map((msg, i) => (
                            <li key={i} >{msg}</li >
                        ))}
                    </ul >
                )}
                {/* Header */}
                <div className="flex items-center justify-between" >
                    <div className="flex items-center space-x-4" >
                        <h1 className="text-3xl font-medium" >{customer.name}</h1 >
                        <StatusBadge status={customer.status} />
                    </div >
                    <div className="flex space-x-2" >
                        <Button onClick={handleEdit} >Edit</Button >
                        <AlertDialogComponent
                            onConfirm={handleDelete}
                            buttonVariant="destructive"
                            triggerText="Cancel Account"
                            title="Confirm Account Cancellation"
                            description="Are you sure you want to cancel this account? This action cannot be undone."
                            confirmText="Confirm Cancellation"
                            cancelText="Keep Account"
                        />
                    </div >
                </div >
                <Separator className="my-6" />
                {/* Profile & Billing Grid & Trial Settings */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6" >
                    {/* Profile */}
                    <ProfileCard
                        customer={customer}
                    />

                    {/* Billing */}
                    <SubscriptionCard
                        customer={customer}
                        disable={disableSubscriptionButton}
                        onCancel={handleCancelSubscription}
                    />

                    {/* Trial Settings Form */}
                    <TrialSettings
                        customer={customer}
                        disable={disableTrialSettings}
                    />
                </div >

                {/*  Forms  */}
                <div className="py-12" >
                    <h1 className="text-2xl" >Forms</h1 >
                    <span className="text-sm text-muted-foreground" >A list of customer forms added.</span >
                    <Separator className="my-4" />
                    <FormTable forms={customer.forms.data} />
                </div >
            </div >
        </AppLayout >
    );
}
