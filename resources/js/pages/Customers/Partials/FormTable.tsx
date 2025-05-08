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
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { Form } from '@/types/forms';
import { FormStatusBadge } from '@/components/badge-form-status';

interface Props
{
    forms: Form[];
}

const statusMap: Record<number, { label: string; variant: React.ComponentProps<typeof FormStatusBadge>['variant'] }> = {
    1: { label: 'Passed', variant: 'green' },
    2: { label: 'Pending', variant: 'amber' },
    3: { label: 'Rerun', variant: 'gray' }
};

export const FormTable: React.FC<Props> = ({ forms }) => {
    const [sorting, setSorting]                   = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters]       = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection]         = React.useState({});

    // ➊ which column are we filtering?
    const [filterColumn, setFilterColumn] = React.useState<string>('title');

    const columns: ColumnDef<Form>[] = [
        {
            id         : 'titleWithUrl',
            accessorKey: 'title',
            header     : 'Form',
            meta       : { title: 'Form' },
            cell       : ({ row }) => {
                const { title, url } = row.original;

                return (
                    <div className="flex flex-col" >
                        <strong className="block" >{title}</strong >
                        <span className="block text-sm text-muted-foreground lowercase" >{url}</span >
                    </div >
                );
            }
        },
        {
            accessorKey: 'domain',
            header     : 'Domain',
            meta       : { title: 'Domain' },
            cell       : ({ row }) => <div className="lowercase" >{row.getValue('domain')}</div >
        },
        {
            accessorKey: 'last_check.status',
            header     : ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                    Status
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                </Button >
            ),
            meta       : { title: 'Status' },
            cell       : ({ row }) => {
                const lastCheck = row.original.last_check;
                const code      = lastCheck?.status ?? 0;

                const map: Record<
                    number,
                    { label: string; variant: React.ComponentProps<typeof FormStatusBadge>['variant'] }
                > = {
                    1: { label: 'Passed', variant: 'green' },
                    2: { label: 'Pending', variant: 'amber' },
                    3: { label: 'Rerun', variant: 'gray' }
                };

                const { label, variant } = map[code] ?? {
                    label  : 'Failed',
                    variant: 'destructive'
                };

                return <FormStatusBadge variant={variant} >{label}</FormStatusBadge >;
            },
            // ← custom filterFn here:
            filterFn: (row, columnId, filterValue) => {
                const code  = row.getValue<number>(columnId);
                const label = (statusMap[code]?.label ?? 'Failed').toLowerCase();
                return label.includes((filterValue as string).toLowerCase());
            }
        },
        {
            accessorKey: 'last_check.date',
            header     : ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                    Last Checked
                    <ArrowUpDown className="ml-1 h-4 w-4" />
                </Button >
            ),
            meta       : { title: 'Last Checked' },
            cell       : ({ getValue }) => (
                <span className="text-sm text-muted-foreground ml-4" >
                    {getValue() as string}
                </span >
            )
        }
    ];

    const table = useReactTable({
        data                    : forms,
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

    // Derive the display‐name for the currently selected column
    const selectedColumn = table.getColumn(filterColumn);
    const filterLabel    =
              selectedColumn?.columnDef.meta?.title ??
              (typeof selectedColumn?.columnDef.header === 'string'
                  ? selectedColumn.columnDef.header
                  : filterColumn);

    return (
        <div className="w-full" >
            {/* Filter toolbar above the table */}
            <div className="flex items-center space-x-2 py-4" >
                {/* Column picker */}
                <Select
                    value={filterColumn}
                    onValueChange={(value) => {
                        table.getColumn(filterColumn)?.setFilterValue(undefined);
                        setFilterColumn(value);
                    }}
                >
                    <SelectTrigger className="w-44" >
                        <SelectValue placeholder="Select column…" />
                    </SelectTrigger >
                    <SelectContent >
                        {table
                            .getAllLeafColumns()
                            .filter(col => col.getCanFilter())
                            .map(col => {
                                const label =
                                          col.columnDef.meta?.title ??
                                          (typeof col.columnDef.header === 'string'
                                              ? col.columnDef.header
                                              : col.id);
                                return (
                                    <SelectItem key={col.id} value={col.id} >
                                        {label}
                                    </SelectItem >
                                );
                            })}
                    </SelectContent >

                </Select >

                {/* Filter input for the selected column */}
                <Input
                    placeholder={`Filter by ${filterLabel}…`}
                    value={
                        (table.getColumn(filterColumn)?.getFilterValue() as string) ?? ''
                    }
                    onChange={(e) =>
                        table.getColumn(filterColumn)?.setFilterValue(e.target.value)
                    }
                    className="max-w-sm"
                />
            </div >

            {/*  Form Table  */}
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

            {/* Pagination */}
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
