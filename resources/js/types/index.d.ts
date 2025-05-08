import { LucideIcon } from 'lucide-react';
import { Form } from '@/types/forms';
import type { Config } from 'ziggy-js';

export interface Auth
{
    user: User;
}

export interface BreadcrumbItem
{
    title: string;
    href: string;
}

export interface NavGroup
{
    title: string;
    items: NavItem[];
}

export interface NavItem
{
    title: string;
    href: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData
{
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    ziggy: Config & { location: string };
    sidebarOpen: boolean;

    [key: string]: unknown;
}

export interface User
{
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;

    [key: string]: unknown; // This allows for additional properties...
}

export interface ICustomers
{
    id: number;
    name: string;
    email: string;
    email_verified_at: string;
    created_at: string;
    trial_ends_at: string;
    trial_form_limit: number;
    can_exceed_trial_limit: number;
    forms_added: number;
    status: string;
}

export interface IFlashMessage
{
    success?: string;
    error?: string;
    errors?: string[];    // if you ever pass an array of errors
}

export interface FormsPayload
{
    data: Form[];
}

export type CustomerTypes = {
    id: number;
    name: string;
    email: string;
    email_verified_at: string;
    created_at: string;
    trial_ends_at: string;
    trial_form_limit: number;
    trial_days: number;
    can_exceed_trial_limit: number;
    forms_added: number;
    forms: FormsPayload;
    status: StatusType;
    stripe_id: string;
    stripe_price: string;
    stripe_status: string;
}
