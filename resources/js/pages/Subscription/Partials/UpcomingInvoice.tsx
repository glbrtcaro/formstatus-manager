import React from 'react';
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
    TableFooter
} from '@/components/ui/table';
import { UpcomingInvoice, TierDef } from '@/types/invoice';
import { Separator } from '@/components/ui/separator';

interface Props
{
    upcoming_invoice: UpcomingInvoice;
    tiers: TierDef[];
}

export default function UpcomingInvoiceTable({ upcoming_invoice, tiers }: Props) {
    const {
              period,
              prorationLines,
              pricingLines,
              subtotal,
              total,
              amount_due
          } = upcoming_invoice;

    const sortedLines = [...prorationLines].sort((a, b) => {
        // 1) primary: earliest period first
        if (a.periodStart !== b.periodStart) {
            return a.periodStart - b.periodStart;
        }
        // 2) secondary: highest amount first (so positive > negative)
        return b.amount - a.amount;
    });

    // // 1) Extract all tier numbers from the descriptions:
    // const tiers = Array.from(
    //     new Set(
    //         pricingLines
    //             .map(l => {
    //                 const match = l.description.match(/\(Tier (\d+)/);
    //                 return match ? parseInt(match[1], 10) : null;
    //             })
    //             .filter((t): t is number => t !== null)
    //     )
    // ).sort((a, b) => a - b);

    const pairedLines: [typeof pricingLines[0], typeof pricingLines[0]?][] = [];
    for (let i = 0; i < pricingLines.length; i += 2) {
        pairedLines.push([pricingLines[i], pricingLines[i + 1]]);
    }

    return (
        <>
            <Table >
                <TableHeader >
                    <TableRow >
                        <TableHead >Description</TableHead >
                        <TableHead className="text-right" >Qty</TableHead >
                        <TableHead className="text-right" >Unit Price</TableHead >
                        <TableHead className="text-right" >Amount</TableHead >
                    </TableRow >
                </TableHeader >

                <TableBody >
                    {sortedLines.map((line, idx) => (
                        <TableRow key={idx} >
                            <TableCell >{line.description}</TableCell >
                            <TableCell className="text-right" >{line.quantity}</TableCell >
                            <TableCell className="text-right" >
                            </TableCell >
                            <TableCell className="text-right" >
                                {line.amount_formatted}
                            </TableCell >
                        </TableRow >
                    ))}
                    <TableRow >
                        <TableCell colSpan={7} >{period}</TableCell >
                    </TableRow >
                    {pairedLines.map(([usageLine, flatLine], idx) => (
                        <React.Fragment key={idx} >
                            {/* 2a) Usage row */}
                            <TableRow >
                                <TableCell className="pl-10" >{usageLine.description}</TableCell >
                                <TableCell className="text-right" >{usageLine.quantity}</TableCell >
                                <TableCell className="text-right" >
                                    ${usageLine.unit_price.toFixed(2)}
                                </TableCell >
                                <TableCell className="text-right" >
                                    {usageLine.amount_formatted}
                                </TableCell >
                            </TableRow >

                            {/* 2b) Flat-fee row */}
                            {flatLine && (
                                <TableRow >
                                    <TableCell className="pl-10" >{flatLine.description}</TableCell >
                                    <TableCell className="text-right" >{flatLine.quantity}</TableCell >
                                    <TableCell />
                                    <TableCell className="text-right" >
                                        {flatLine.amount_formatted}
                                    </TableCell >
                                </TableRow >
                            )}
                        </React.Fragment >
                    ))}
                </TableBody >
            </Table >
            <div className="mt-6 space-y-1 text-right font-medium space-x-2" >
                <div >
                    <span className="inline-block w-100 text-right pr-10" >Subtotal</span >
                    ${subtotal.toFixed(2)}
                </div >
                <div >
                    <span className="inline-block w-100 text-right pr-10" >Total excluding tax</span >
                    ${total.toFixed(2)}
                </div >
                <Separator className="my-4" />
                <div >
                    <span className="inline-block w-100 text-right pr-10" >Amount due</span >
                    ${amount_due.toFixed(2)}
                </div >
            </div >
        </>
    );
}

