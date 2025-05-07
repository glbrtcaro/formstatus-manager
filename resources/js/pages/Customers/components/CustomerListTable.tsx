'use client';

import * as React from 'react';
import {
    ArrowUpDown,
    ChevronDown,
    ChevronLeftIcon,
    ChevronRightIcon,
    ChevronsLeftIcon,
    ChevronsRightIcon,
    MoreHorizontal
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import {
    ColumnDef,
    SortingState,
    ColumnFiltersState,
    VisibilityState,
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    getPaginationRowModel, flexRender
} from '@tanstack/react-table';
import { CustomerTypes } from '@/types';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { StatusBadge } from '@/pages/Customers/components/StatusBadge';
import { Inertia } from '@inertiajs/inertia';

interface ITableComponentProps
{
    customers: CustomerTypes[];
}

export const CustomerListTable: React.FC<ITableComponentProps> = ({ customers }) => {
    const [sorting, setSorting]                   = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters]       = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection]         = React.useState({});

    const columns: ColumnDef<CustomerTypes>[] = [
        {
            id           : 'select',
            header       : ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && 'indeterminate')
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell         : ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding : false
        },
        {
            accessorKey: 'name',
            header     : ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                    >
                        Name
                        <ArrowUpDown />
                    </Button >
                );
            },
            cell       : ({ row }) => (
                <div className="capitalize" >{row.getValue('name')}</div >
            )
        },
        {
            accessorKey: 'email',
            header     : 'Email',
            cell       : ({ row }) => <div className="lowercase" >{row.getValue('email')}</div >
        },
        {
            accessorKey: 'status',
            header     : 'Status',
            cell       : ({ row }) => {
                return <StatusBadge status={row.getValue('status')} />;
            }
        },
        {
            accessorKey: 'email_verified_at',
            header     : ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                    Verified At
                    <ArrowUpDown />
                </Button >
            ),
            cell       : ({ row }) => {
                const emailVerifiedAt = row.getValue('email_verified_at') as string;

                if (!emailVerifiedAt) {
                    return <div className="text-left font-medium" ></div >;
                }

                const date          = new Date(emailVerifiedAt);
                const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

                return <div className="text-left font-medium" >{formattedDate}</div >;
            },
            sortingFn  : (rowA, rowB) => {
                const dateA = new Date(rowA.getValue('email_verified_at'));
                const dateB = new Date(rowB.getValue('email_verified_at'));
                return dateA > dateB ? 1 : dateA < dateB ? -1 : 0;
            }
        },
        {
            accessorKey: 'created_at',
            header     : ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                    >
                        Created At
                        <ArrowUpDown />
                    </Button >
                );
            },
            cell       : ({ row }) => {
                const createdAt = row.getValue('created_at') as string;

                if (!createdAt) {
                    return <div className="text-left font-medium" ></div >;
                }

                const date          = new Date(createdAt);
                const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

                return <div className="text-left font-medium" >{formattedDate}</div >;
            },
            sortingFn  : (rowA, rowB) => {
                const dateA = new Date(rowA.getValue('created_at'));
                const dateB = new Date(rowB.getValue('created_at'));
                return dateA > dateB ? 1 : dateA < dateB ? -1 : 0;
            }
        },
        {
            accessorKey: 'forms_added',
            header     : 'Forms Added',
            cell       : ({ row }) => {
                const formsAdded = row.getValue('forms_added') as string;
                if (!formsAdded) {
                    return <div className="text-left font-medium" ></div >;
                }

                return <div className="text-left font-medium" >{formsAdded}</div >;
            }
        },
        {
            accessorKey: 'trial_ends_at',
            header     : ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                    >
                        Trial Ends At
                        <ArrowUpDown />
                    </Button >
                );
            },
            cell       : ({ row }) => {
                const trialEndsAt = row.getValue('trial_ends_at') as string;

                if (!trialEndsAt) {
                    return <div className="text-left font-medium" ></div >;
                }

                const date          = new Date(trialEndsAt);
                const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

                return <div className="text-left font-medium" >{formattedDate}</div >;
            },
            sortingFn  : (rowA, rowB) => {
                const dateA = new Date(rowA.getValue('trial_ends_at'));
                const dateB = new Date(rowB.getValue('trial_ends_at'));
                return dateA > dateB ? 1 : dateA < dateB ? -1 : 0;
            }
        },
        {
            accessorKey: 'trial_form_limit',
            header     : 'Trial Form Limit',
            cell       : ({ row }) => {
                return <div className="text-left font-medium px-1" >{row.getValue('trial_form_limit')}</div >;
            }
        },
        {
            accessorKey: 'can_exceed_trial_limit',
            header     : () => <div className="text-center" >Exceed Trial Limit</div >,
            cell       : ({ row }) => {
                const canExceedTrialLimit = row.getValue('can_exceed_trial_limit') as number;

                const formattedValue = canExceedTrialLimit === 1 ? 'Yes' : '';

                return <div className="font-medium text-center" >{formattedValue}</div >;
            }
        },
        {
            id          : 'actions',
            enableHiding: false,
            cell        : ({ row }) => {
                const customer = row.original as CustomerTypes;

                // Navigate to the customer detail page
                const viewCustomerDetail = () => {
                    Inertia.get(`/customer-management/${customer.id}`);
                };

                return (
                    <DropdownMenu >
                        <DropdownMenuTrigger asChild >
                            <Button variant="ghost" className="h-8 w-8 p-0" >
                                <span className="sr-only" >Open menu</span >
                                <MoreHorizontal />
                            </Button >
                        </DropdownMenuTrigger >
                        <DropdownMenuContent align="end" >
                            <DropdownMenuLabel >Actions</DropdownMenuLabel >
                            <DropdownMenuItem onClick={viewCustomerDetail} >
                                View customer
                            </DropdownMenuItem >
                            <DropdownMenuItem >View payment details</DropdownMenuItem >
                        </DropdownMenuContent >
                    </DropdownMenu >
                );
            }
        }
    ];

    const table = useReactTable({
        data                    : customers,
        columns,
        onSortingChange         : setSorting,
        onColumnFiltersChange   : setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange    : setRowSelection,
        getCoreRowModel         : getCoreRowModel(),
        getPaginationRowModel   : getPaginationRowModel(),
        getSortedRowModel       : getSortedRowModel(),
        getFilteredRowModel     : getFilteredRowModel(),
        state                   : {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection
        }
    });

    return (
        <div className="w-full py-6 px-6" >
            <div className="flex items-center py-4" >
                <Input
                    placeholder="Filter names..."
                    value={(table.getColumn('name')?.getFilterValue() as string) ?? ''}
                    onChange={(event) =>
                        table.getColumn('name')?.setFilterValue(event.target.value)
                    }
                    className="max-w-sm"
                />
                <DropdownMenu >
                    <DropdownMenuTrigger asChild >
                        <Button variant="outline" className="ml-auto" >
                            Columns <ChevronDown />
                        </Button >
                    </DropdownMenuTrigger >
                    <DropdownMenuContent align="end" >
                        {table
                            .getAllColumns()
                            .filter((column) => column.getCanHide())
                            .map((column) => (
                                <DropdownMenuCheckboxItem
                                    key={column.id}
                                    checked={column.getIsVisible()}
                                    onCheckedChange={(value) =>
                                        column.toggleVisibility(!!value)
                                    }
                                >
                                    {column.id}
                                </DropdownMenuCheckboxItem >
                            ))}
                    </DropdownMenuContent >
                </DropdownMenu >
            </div >

            {/* Table */}
            <div className="rounded-md border" >
                <Table >
                    <TableHeader className="bg-muted" >
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} >
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                    </TableHead >
                                ))}
                            </TableRow >
                        ))}
                    </TableHeader >
                    <TableBody >
                        {table.getRowModel().rows.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id} >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} >
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell >
                                    ))}
                                </TableRow >
                            ))
                        ) : (
                            <TableRow >
                                <TableCell colSpan={columns.length} className="h-24 text-center" >
                                    No results.
                                </TableCell >
                            </TableRow >
                        )}
                    </TableBody >
                </Table >
            </div >
            {/*<div className="flex items-center justify-end space-x-2 py-4" >*/}
            {/*    <div className="flex-1 text-sm text-muted-foreground" >*/}
            {/*        {table.getFilteredSelectedRowModel().rows.length} of{" "}*/}
            {/*        {table.getFilteredRowModel().rows.length} row(s) selected.*/}
            {/*    </div >*/}
            {/*    <div className="space-x-2" >*/}
            {/*        <Button*/}
            {/*            variant="outline"*/}
            {/*            size="sm"*/}
            {/*            onClick={() => table.previousPage()}*/}
            {/*            disabled={!table.getCanPreviousPage()}*/}
            {/*        >*/}
            {/*            Previous*/}
            {/*        </Button >*/}
            {/*        <Button*/}
            {/*            variant="outline"*/}
            {/*            size="sm"*/}
            {/*            onClick={() => table.nextPage()}*/}
            {/*            disabled={!table.getCanNextPage()}*/}
            {/*        >*/}
            {/*            Next*/}
            {/*        </Button >*/}
            {/*    </div >*/}
            {/*</div >*/}
            <div className="flex items-center justify-between px-4 py-4" >
                <div className="hidden flex-1 text-sm text-muted-foreground lg:flex" >
                    {table.getFilteredSelectedRowModel().rows.length} of{' '}
                    {table.getFilteredRowModel().rows.length} row(s) selected.
                </div >
                <div className="flex w-full items-center gap-8 lg:w-fit" >
                    <div className="hidden items-center gap-2 lg:flex" >
                        <Label htmlFor="rows-per-page" className="text-sm font-medium" >
                            Rows per page
                        </Label >
                        <Select
                            value={`${table.getState().pagination.pageSize}`}
                            onValueChange={(value: string) => {
                                table.setPageSize(Number(value));
                            }}
                        >
                            <SelectTrigger className="w-20" id="rows-per-page" >
                                <SelectValue
                                    placeholder={table.getState().pagination.pageSize.toString()}
                                />
                            </SelectTrigger >
                            <SelectContent side="top" >
                                {[5, 10, 20, 30, 50, 100].map((pageSize) => (
                                    <SelectItem key={pageSize} value={`${pageSize}`} >
                                        {pageSize}
                                    </SelectItem >
                                ))}
                            </SelectContent >
                        </Select >
                    </div >
                    <div className="flex w-fit items-center justify-center text-sm font-medium" >
                        Page {table.getState().pagination.pageIndex + 1} of{' '}
                        {table.getPageCount()}
                    </div >
                    <div className="ml-auto flex items-center gap-2 lg:ml-0" >
                        <Button
                            variant="outline"
                            className="hidden h-8 w-8 p-0 lg:flex"
                            onClick={() => table.setPageIndex(0)}
                            disabled={!table.getCanPreviousPage()}
                        >
                            <span className="sr-only" >Go to first page</span >
                            <ChevronsLeftIcon />
                        </Button >
                        <Button
                            variant="outline"
                            className="size-8"
                            size="icon"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            <span className="sr-only" >Go to previous page</span >
                            <ChevronLeftIcon />
                        </Button >
                        <Button
                            variant="outline"
                            className="size-8"
                            size="icon"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            <span className="sr-only" >Go to next page</span >
                            <ChevronRightIcon />
                        </Button >
                        <Button
                            variant="outline"
                            className="hidden size-8 lg:flex"
                            size="icon"
                            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                            disabled={!table.getCanNextPage()}
                        >
                            <span className="sr-only" >Go to last page</span >
                            <ChevronsRightIcon />
                        </Button >
                    </div >
                </div >
            </div >
        </div >
    );
};
