import React from 'react';

type StatusType =
    | 'Not Verified'
    | 'Expired Trial'
    | 'Subscribed'
    | 'Cancelled Subscription'
    | 'Grace Period'
    | 'Trial'
    | 'Trial Override'
    | 'Trial Ended';

interface StatusBadgeProps
{
    status: StatusType;
}

const STATUS_STYLES: Record<StatusType, string> = {
    'Not Verified'          : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100',
    'Expired Trial'         : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100',
    'Subscribed'            : 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100',
    'Cancelled Subscription': 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100',
    'Grace Period'          : 'bg-orange-100 text-orange-800 dark:bg-orange-800 dark:text-orange-100',
    'Trial'                 : 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100',
    'Trial Override'        : 'bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100',
    'Trial Ended'           : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100'
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
    // Fallback to "Trial Ended" if an unknown status is passed
    const classes = STATUS_STYLES[status] ?? '';

    return (
        <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${classes}`}
        >
      {status}
    </span >
    );
};
