'use client';

import React, { useState } from 'react';

import { useDeleteUserAccountMutation } from '@features/settings/api/settings.mutation';
import { AccountDeletionModalProps } from '@features/settings/types/settings-component.types';
import { Button } from '@shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@shared/ui/dialog';
import { Input } from '@shared/ui/input';
import { Label } from '@shared/ui/label';
import { USER_ACCOUNT_DELETION_LABELS } from '@shared/constants';

const AccountDeletionModal: React.FC<AccountDeletionModalProps> = ({ show, setShow }) => {
    const [confirmationText, setConfirmationText] = useState<string>('');
    const { mutate: executeDeleteAccount, isPending } = useDeleteUserAccountMutation();
    const isConfirmed = confirmationText.trim() === 'DELETE';

    const handleConfirmDeletion = (): void => {
        if (!isConfirmed || isPending) return;
        executeDeleteAccount({ confirmationText: confirmationText.trim() });
    };

    const handleOpenChange = (open: boolean): void => {
        if (!isPending) {
            setConfirmationText('');
            setShow(open);
        }
    };

    return (
        <Dialog open={show} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{USER_ACCOUNT_DELETION_LABELS.TITLE}</DialogTitle>
                    <DialogDescription>{USER_ACCOUNT_DELETION_LABELS.DESCRIPTION}</DialogDescription>
                </DialogHeader>
                <div className="space-y-2 py-2">
                    <Label htmlFor="delete-confirmation">
                        Type <span className="font-mono font-semibold">DELETE</span> to confirm
                    </Label>
                    <Input
                        id="delete-confirmation"
                        value={confirmationText}
                        onChange={(e) => setConfirmationText(e.target.value)}
                        placeholder={'DELETE'}
                        disabled={isPending}
                        autoComplete="off"
                    />
                </div>
                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>
                        Cancel
                    </Button>
                    <Button variant="destructive" onClick={handleConfirmDeletion} disabled={!isConfirmed || isPending} className="cursor-pointer">
                        {isPending ? 'Deleting Account...' : 'Permanently Delete Account'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AccountDeletionModal;
