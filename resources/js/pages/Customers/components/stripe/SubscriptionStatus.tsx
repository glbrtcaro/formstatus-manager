// resources/js/Pages/Customers/Components/Stripe/SubscriptionStatusBadge.tsx
import React from 'react';

export type SubscriptionStatus =
    | 'trialing'
    | 'active'
    | 'incomplete'
    | 'incomplete_expired'
    | 'past_due'
    | 'canceled'
    | 'unpaid'
    | 'paused';

interface BadgeProps
{
    status: SubscriptionStatus;
}

const statusStyles: Record<SubscriptionStatus, string> = {
    trialing          : 'border border-blue-400 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
    active            : 'border border-green-400 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
    incomplete        : 'border border-orange-400 bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100',
    incomplete_expired: 'border border-red-400 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
    past_due          : 'border border-yellow-400 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
    canceled          : 'border border-gray-400 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    unpaid            : 'border border-red-400 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
    paused            : 'border border-gray-400 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
};

const humanize = (s: string) =>
    s
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

export const SubscriptionStatusBadge: React.FC<BadgeProps> = ({ status }) => {
    const classes = statusStyles[status] ?? statusStyles.paused;
    return (
        <span
            className={[
                'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium',
                classes
            ].join(' ')}
        >
      {humanize(status)}
    </span >
    );
};
