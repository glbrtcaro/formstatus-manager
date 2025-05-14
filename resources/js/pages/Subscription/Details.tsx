import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Separator } from '@/components/ui/separator';
import { CustomerTypes, BreadcrumbItem } from '@/types';
import { IStripeSubscription } from '@/types/subscription';
import { UpcomingInvoice, TierDef } from '@/types/invoice';
import { SubscriptionStatusBadge } from '@/pages/Customers/components/stripe/SubscriptionStatus';
import { formatShortDate } from '@/utils/dateUtils';
import InvoiceTable from '@/pages/Subscription/Partials/InvoiceTable';
import UpcomingInvoiceTable from '@/pages/Subscription/Partials/UpcomingInvoice';


interface Props
{
    customer: CustomerTypes;
    subscription: IStripeSubscription;
    upcoming_invoice: UpcomingInvoice;
    tiers: TierDef[];
}

export default function Details({ customer, subscription, upcoming_invoice, tiers }: Props) {

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Customer Management', href: '/customer-management' },
        { title: customer.name, href: `/customer-management/${customer.id}` },
        { title: 'Subscription Details', href: `/customer-management/${customer.id}/subscription` }
    ];

    const startDate         = formatShortDate(subscription.start_date);
    const nextInvoiceDate   = formatShortDate(subscription.invoice.next_invoice_date);
    const nextInvoiceAmount = subscription.invoice.next_invoice_amount;

    return (
        <AppLayout breadcrumbs={breadcrumbs} >
            <Head title={`Subscription Details: ${customer.name}`} />
            <div className="space-y-6 p-6" >
                <div className="flex justify-start items-center space-x-2" >
                    <h1 className="text-3xl font-medium leading-none" >{customer.name}</h1 >
                    <span className="mt-2 text-xl text-gray-600" >on</span >
                    <p className="mt-2 text-xl" >{subscription.product_names}</p >
                    <SubscriptionStatusBadge status={subscription.status} />
                </div >
                <Separator className="my-4" />
                <div className="flex h-12 items-center space-x-4 text-sm" >
                    <div >
                        <h5 className="text-muted-foreground mb-2" >Started</h5 >
                        <span >{startDate}</span >
                    </div >
                    <Separator orientation="vertical" />
                    <div className="text-red-600 font-medium" >
                        <h5 className="text-muted-foreground mb-2" >Next invoice</h5 >
                        <span >{`${nextInvoiceAmount} on ${nextInvoiceDate}`}</span >
                    </div >
                    <Separator orientation="vertical" />
                    <div >
                        <h5 className="text-muted-foreground mb-2" >Subscription ID</h5 >
                        <span >{subscription.id}</span >
                    </div >
                    <Separator orientation="vertical" />
                    <div >
                        <h5 className="text-muted-foreground mb-2" >Billed Forms</h5 >
                        <span className="flex justify-center" >{subscription.quantity}</span >
                    </div >
                </div >

                {/* Invoices */}
                <div className="py-12" >
                    <h1 className="text-2xl" >Invoices</h1 >
                    <span className="text-sm text-muted-foreground" >A list of your recent invoices.</span >
                    <Separator className="my-4" />
                    <InvoiceTable subscription={subscription} />
                </div >

                {/* Upcoming Invoices */}
                <div className="py-4" >
                    <h1 className="text-2xl" >Upcoming Invoices</h1 >
                    <span className="text-sm text-muted-foreground" >
                      This is a preview of the invoice that will be billed on{' '}<span
                        className="font-medium text-gray-900" >{nextInvoiceDate}</span >. It may change if the subscription is updated.
                    </span >
                    <Separator className="my-4" />
                    <UpcomingInvoiceTable
                        upcoming_invoice={upcoming_invoice}
                        tiers={tiers}
                    />
                </div >
            </div >
        </AppLayout >
    );
}
