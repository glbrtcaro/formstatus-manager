'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction
} from '@/components/ui/alert-dialog';

interface AlertDialogProps
{
    /** Callback invoked when the user confirms cancellation */
    onConfirm: () => void;
    /** Variant for the trigger button */
    buttonVariant?: React.ComponentProps<typeof Button>['variant'];
    buttonTriggerDisable?: boolean;
    /** Optional trigger text override */
    triggerText?: string;
    /** Optional dialog title override */
    title?: string;
    /** Optional dialog description override */
    description?: string;
    /** Optional confirm button text override */
    confirmText?: string;
    /** Optional cancel button text override */
    cancelText?: string;
}

export function AlertDialogComponent({
    onConfirm,
    buttonVariant,
    buttonTriggerDisable = false,
    triggerText,
    title,
    description,
    confirmText,
    cancelText
}: AlertDialogProps) {
    return (
        <AlertDialog >
            <AlertDialogTrigger asChild >
                <Button
                    variant={buttonVariant}
                    disabled={buttonTriggerDisable}
                    className={buttonTriggerDisable ? 'disabled:opacity-50' : ''}
                >
                    {triggerText}
                </Button >
            </AlertDialogTrigger >
            <AlertDialogContent >
                <AlertDialogHeader >
                    <AlertDialogTitle >{title}</AlertDialogTitle >
                    <AlertDialogDescription >{description}</AlertDialogDescription >
                </AlertDialogHeader >
                <AlertDialogFooter >
                    <AlertDialogCancel >{cancelText}</AlertDialogCancel >
                    <AlertDialogAction onClick={onConfirm} >{confirmText}</AlertDialogAction >
                </AlertDialogFooter >
            </AlertDialogContent >
        </AlertDialog >
    );
}
