'use client';

import { X } from 'lucide-react';
import React from 'react';

import { useComposeEmailHeader } from '@features/emails/hooks';
import { ComposeEmailHeaderProps } from '@features/emails/types';
import { useIsMobile } from '@shared/hooks';
import { Badge } from '@shared/ui/badge';
import { Input } from '@shared/ui/input';
import { Separator } from '@shared/ui/separator';
import SearchToEmailPopup from './SearchToEmailPopup';

const ComposeEmailHeader: React.FC<ComposeEmailHeaderProps> = ({
    composeEmailBody,
    setComposeEmailBody,
    isToFocused,
    setIsToFocused,
    searchOtherContactsData,
    isSearchingContacts,
    toEmailSearchText,
    setToEmailSearchText,
    debouncedToEmailSearchText,
}) => {
    const isMobile = useIsMobile();

    const {
        states: { dropdownContacts, safeHighlightedIndex },
        setters: { setHighlightedIndex },
        actions: { handleSelectContact, handleToKeyDown },
    } = useComposeEmailHeader({
        selectedEmails: composeEmailBody.to,
        toEmailSearchText,
        isToFocused,
        setIsToFocused,
        debouncedToEmailSearchText,
        setComposeEmailBody,
        setToEmailSearchText,
        searchOtherContactsData,
        isSearchingContacts,
    });

    return (
        <div className="flex flex-col">
            {composeEmailBody.to.length > 0 && (
                <div className="flex flex-wrap gap-2 p-1 px-2">
                    {composeEmailBody.to.map((item) => {
                        return (
                            <Badge key={item} variant="outline" className="px-2 py-1">
                                {item}
                                <span
                                    className="hover:bg-muted ml-1 flex cursor-pointer items-center justify-center rounded-full"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setComposeEmailBody((prev) => ({
                                            ...prev,
                                            to: prev.to.filter((email) => email !== item),
                                        }));
                                    }}
                                >
                                    <X className="size-3" strokeWidth={isMobile ? 2 : 3} />
                                </span>
                            </Badge>
                        );
                    })}
                </div>
            )}
            <div className="relative flex flex-col">
                <Input
                    className={`${isMobile ? 'text-xs' : 'text-sm'} focus-visible:bg-sidebar rounded-none border-none focus-visible:ring-0`}
                    placeholder={isToFocused ? 'To' : 'Recipients'}
                    value={toEmailSearchText}
                    onFocus={() => setIsToFocused(true)}
                    onBlur={() => setIsToFocused(false)}
                    onChange={(e) => {
                        setToEmailSearchText(e.target.value);
                        setHighlightedIndex(0);
                    }}
                    onKeyDown={handleToKeyDown}
                />
                <SearchToEmailPopup
                    data={dropdownContacts}
                    selectedEmails={composeEmailBody.to}
                    highlightedIndex={safeHighlightedIndex}
                    onSelectContact={handleSelectContact}
                    onHighlightChange={setHighlightedIndex}
                />
            </div>
            <Separator className="bg-sidebar h-2" />
            <Input
                className={`${isMobile ? 'text-xs' : 'text-sm'} focus-visible:bg-sidebar rounded-none border-none focus-visible:ring-0`}
                placeholder="Subject"
                value={composeEmailBody.subject || ''}
                onChange={(e) => setComposeEmailBody((prev) => ({ ...prev, subject: e.target.value }))}
            />
        </div>
    );
};

export default ComposeEmailHeader;
