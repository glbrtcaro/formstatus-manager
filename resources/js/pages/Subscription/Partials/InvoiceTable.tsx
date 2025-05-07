import React from 'react';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TableFooter } from '@/components/ui/table';
import { IStripeSubscription } from '@/types/subscription';
import dayjs from 'dayjs';

interface Props
{
    subscription: IStripeSubscription;
}

export default function InvoiceTable({ subscription }: Props) {
    const invoices = subscription.invoice.my_invoices;

    // Derive a human-readable frequency from the billing reason
    const getFrequency = (reason: string) => {
        switch (reason) {
            case 'subscription_cycle':
                return 'Monthly';
            case 'subscription_create':
                return 'First Invoice';
            case 'subscription_update':
                return 'Updated';
            default:
                // Fallback: replace underscores and capitalize words
                return reason
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (c) => c.toUpperCase());
        }
    };

    return (
        <Table >
            <TableHeader >
                <TableRow >
                    <TableHead className="text-left" >Amount</TableHead >
                    <TableHead >Frequency</TableHead >
                    <TableHead className="w-[150px]" >Invoice #</TableHead >
                    <TableHead >Due</TableHead >
                    <TableHead >Created</TableHead >
                </TableRow >
            </TableHeader >

            <TableBody >
                {invoices.length > 0 ? (
                    invoices.map((invoice) => (
                        <TableRow key={(invoice.id)} >
                            <TableCell className="text-left space-x-4 flex items-center" >
                                <span >{invoice.total}</span >
                                <span className="text-muted-foreground" >{invoice.currency.toUpperCase()}</span >
                                <span >{invoice.status.toUpperCase()}</span >
                            </TableCell >

                            {/* Display billing reason */}
                            <TableCell >
                                {getFrequency(invoice.billing_reason)}
                            </TableCell >

                            {/* Display invoice ID or human-readable number */}
                            <TableCell >
                                {invoice.number}
                            </TableCell >

                            {/* Due date */}
                            <TableCell >
                                {invoice.due_date
                                    ? dayjs(invoice.due_date).format('MMM D, YYYY')
                                    : '—'}
                            </TableCell >

                            <TableCell >
                                {dayjs(invoice.created_at).format('MMM D, YYYY h:mm A')}
                            </TableCell >
                        </TableRow >
                    ))
                ) : (
                    <TableRow >
                        <TableCell colSpan={4} className="text-center text-gray-500" >
                            No invoices found.
                        </TableCell >
                    </TableRow >
                )}
            </TableBody >
            <TableFooter >
                <TableRow >
                    {/* Sum of all invoice amounts */}
                    <TableCell colSpan={6} className="text-left space-x-4" >
                        <span className="text-red-600 font-medium" >
                            {new Intl.NumberFormat('en-US', {
                                style   : 'currency',
                                currency: invoices[0]?.currency.toUpperCase() || 'USD'
                            }).format(
                                invoices.reduce((sum, inv) => sum + inv.amount_due, 0) / 100
                            )}
                        </span >
                        <span >Total</span >
                    </TableCell >
                </TableRow >
            </TableFooter >
        </Table >
    );
}
