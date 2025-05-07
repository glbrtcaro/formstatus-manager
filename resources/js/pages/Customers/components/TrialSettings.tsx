'use client';

import * as React from 'react';
import { useForm } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CustomerTypes } from '@/types';

interface TrialSettingsProps
{
    customer: CustomerTypes;
    disable?: boolean;
}

export function TrialSettings({ customer, disable = false }: TrialSettingsProps) {
    // Initialize form with customer trial data
    const { data, setData, post, processing, errors } = useForm({
        trial_ends_at         : customer.trial_ends_at ? customer.trial_ends_at.split(' ')[0] : '',
        trial_form_limit      : customer.trial_form_limit,
        trial_days            : customer.trial_days,
        can_exceed_trial_limit: customer.can_exceed_trial_limit ? 1 : 0
    });

    // Local state for days offset input
    const [daysOffset, setDaysOffset] = React.useState<number>(data.trial_days);

    // Track whether Apply should be disabled
    const [applyDisabled, setApplyDisabled] = React.useState<boolean>(true);

    // Helper to compute difference in days between a date string and today
    const calculateDiffDays = (dateStr: string): number => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selected = new Date(dateStr);
        selected.setHours(0, 0, 0, 0);
        const diffMs = selected.getTime() - today.getTime();
        return Math.round(diffMs / (1000 * 60 * 60 * 24));
    };

    // Handler: add daysOffset to current form value
    const applyOffset = () => {
        const now      = new Date();
        const existing = data.trial_ends_at ? new Date(data.trial_ends_at) : now;
        const base     = existing > now ? existing : now;
        base.setDate(base.getDate() + daysOffset);
        const formatted = base.toISOString().split('T')[0];

        setData('trial_ends_at', formatted);
        setData('trial_days', daysOffset);
        setApplyDisabled(true);
    };

    // Submit updated trial settings
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('customer-management.update_customer_trial_settings', { id: customer.id }), {
            preserveScroll: true,
            onError       : () => {
                // errors available in `errors` object
            }
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4" >
            <Card className={disable ? 'opacity-50' : ''} >
                <CardHeader ><CardTitle >Trial Settings</CardTitle ></CardHeader >
                <CardContent className="space-y-4" >
                    <div className="flex items-end gap-4" >
                        {/* Offset Input */}
                        <div className="flex-1" >
                            <label htmlFor="days_offset" className="block text-sm font-medium" >Set Trial Length (days)</label >
                            <div className="mt-1 flex items-center gap-2" >
                                <input
                                    type="number"
                                    id="days_offset"
                                    value={daysOffset}
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value, 10) || 0;
                                        setDaysOffset(val);
                                        setApplyDisabled(false);
                                    }}
                                    disabled={disable}
                                    className="w-24 rounded-md border p-2"
                                />
                                <Button type="button" size="sm" onClick={applyOffset} disabled={disable || applyDisabled} >
                                    Apply
                                </Button >
                            </div >
                        </div >

                        {/* Date Picker */}
                        <div className="flex-1" >
                            <label htmlFor="trial_ends_at" className="block text-sm font-medium" >Trial Ends At</label >
                            <input
                                type="date"
                                id="trial_ends_at"
                                value={data.trial_ends_at}
                                onChange={(e) => {
                                    setData('trial_ends_at', e.target.value);
                                    const diffDays = calculateDiffDays(e.target.value);
                                    setDaysOffset(diffDays);
                                    setData('trial_days', diffDays);
                                    setApplyDisabled(true);
                                }}
                                disabled={disable}
                                className="mt-1 w-full rounded-md border p-2"
                            />
                            {errors.trial_ends_at && <p className="text-red-600 text-sm" >{errors.trial_ends_at}</p >}
                        </div >
                    </div >

                    {/* Exceed Trial Limit */}
                    <div className="flex items-center gap-2" >
                        <input
                            type="checkbox"
                            id="can_exceed_trial_limit"
                            checked={!!data.can_exceed_trial_limit}
                            onChange={(e) => setData('can_exceed_trial_limit', e.target.checked ? 1 : 0)}
                            disabled={disable}
                            className="h-4 w-4 rounded"
                        />
                        <label htmlFor="can_exceed_trial_limit" className="text-sm font-medium" >Can Exceed Trial Limit</label >
                    </div >

                    {/* Trial Form Limit */}
                    <div >
                        <label htmlFor="trial_form_limit" className="block text-sm font-medium" >Trial Form Limit</label >
                        <input
                            type="number"
                            id="trial_form_limit"
                            value={data.trial_form_limit}
                            onChange={(e) => setData('trial_form_limit', parseInt(e.target.value, 10) || 0)}
                            min={0}
                            disabled={disable || !!data.can_exceed_trial_limit}
                            className={disable || !!data.can_exceed_trial_limit ? 'opacity-50 bg-gray-100 mt-1 w-full' +
                                ' rounded-md border p-2' : 'mt-1 w-full rounded-md' +
                                ' border p-2'}
                        />
                        {errors.trial_form_limit && <p className="text-red-600 text-sm" >{errors.trial_form_limit}</p >}
                    </div >
                </CardContent >
                <div className="flex justify-end px-6" >
                    <Button type="submit" disabled={processing || disable} >
                        {processing ? 'Saving...' : 'Save Settings'}
                    </Button >
                </div >
            </Card >
        </form >
    );
}
