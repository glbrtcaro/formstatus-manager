// resources/js/types/subscription.d.ts

export interface ISubscriptionItem
{
    id: string;
    name: string;
    quantity: number;
    unit_amount: number;
}

export interface InvoiceSubscription
{
    id: string;
    number: string;
    total: number;        // cents
    amount_paid: number;
    amount_due: number;
    currency: string;     // e.g. "usd"
    billing_reason: string;
    due_date: string | null;
    created_at: string;   // ISO-8601
    status: 'paid' | 'open' | string;
    invoice_pdf: string;
}

export interface IInvoice
{
    next_invoice_date: string;
    next_invoice_amount: string;
    my_invoices: InvoiceSubscription[];
}

export interface IStripeSubscription
{
    id: string;
    status: StatusType;
    start_date: string;
    invoice: IInvoice;
    product_names: string[];
    quantity: number;
    items: ISubscriptionItem[];
}
