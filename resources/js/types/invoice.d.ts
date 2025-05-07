export interface InvoiceLine
{
    id: string;
    description: string;
    quantity: number;
    unit_price: number;
    amount: number;
    amount_formatted: string;
    periodStart: number;
    periodEnd: number;
}

export interface TierDef
{
    up_to: number | null;   // null = “infinity”
    unit_amount: number;    // cents
    flat_amount: number;    // cents
}

// 2. Define the shape of the upcoming invoice preview
export interface UpcomingInvoice
{
    period: string;
    prorationLines: InvoiceLine[];
    pricingLines: InvoiceLine[];
    subtotal: number;
    total: number;
    amount_due: number;
}
