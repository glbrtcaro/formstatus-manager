'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { CustomerTypes } from '@/types';

interface ProfileCardProps
{
    /** Customer data to display */
    customer: CustomerTypes;
}

export function ProfileCard({ customer }: ProfileCardProps) {
    // Helper to format dates as YYYY-MM-DD or show a dash
    const formatDate = (dateStr?: string) =>
        dateStr ? new Date(dateStr).toLocaleDateString('en-CA') : '—';

    return (
        <Card >
            <CardHeader >
                <CardTitle >Profile</CardTitle >
            </CardHeader >
            <CardContent className="space-y-2" >
                <div className="flex justify-between items-center" >
                    <span className="font-medium" >Email:</span >
                    <span className="text-gray-600" >{customer.email ?? '--'}</span >
                </div >
                <div className="flex justify-between items-center" >
                    <span className="font-medium" >Joined At:</span >
                    <span className="text-gray-600" >{formatDate(customer.created_at) ?? '--'}</span >
                </div >
                <div className="flex justify-between items-center" >
                    <span className="font-medium" >Verified On:</span >
                    <span
                        className="text-gray-600" >{customer.email_verified_at ? formatDate(customer.email_verified_at) : '—'}</span >
                </div >
            </CardContent >
        </Card >
    );
}
