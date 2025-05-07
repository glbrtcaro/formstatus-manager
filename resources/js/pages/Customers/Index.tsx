import * as React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { CustomerTypes } from '@/types';
import { CustomerListTable } from '@/pages/Customers/components/CustomerListTable';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Customer Management',
        href : '/customer-management'
    }
];

const CustomerManagementIndex: React.FC<{ customers: CustomerTypes[] }> = ({ customers }) => {
    return (
        <AppLayout breadcrumbs={breadcrumbs} >
            <Head title="Customer Management" />
            <CustomerListTable customers={customers} />
        </AppLayout >
    );
};

export default CustomerManagementIndex;
