'use client';

import React, { useEffect, useRef } from 'react';

import { SearchToEmailPopupProps } from '@features/emails/types';

const SearchToEmailPopup: React.FC<SearchToEmailPopupProps> = ({ data, selectedEmails, highlightedIndex, onSelectContact, onHighlightChange }) => {
    const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        if (highlightedIndex >= 0) {
            itemRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
        }
    }, [highlightedIndex]);

    if (!data.length) return null;

    const addedEmails = new Set(selectedEmails.map((email) => email.toLowerCase()));

    return (
        <div className="bg-popover text-popover-foreground border-border absolute top-9 left-3 z-20 flex max-h-52 min-w-64 flex-col overflow-auto rounded-b-lg border shadow-md">
            {data.map((contact, index) => {
                const isAdded = addedEmails.has(contact.email.toLowerCase());
                const isHighlighted = !isAdded && index === highlightedIndex;

                return (
                    <div
                        key={contact.email}
                        ref={(el) => {
                            itemRefs.current[index] = el;
                        }}
                        aria-disabled={isAdded}
                        className={`flex flex-col p-2 transition-colors ${
                            isAdded
                                ? 'cursor-not-allowed opacity-50'
                                : isHighlighted
                                  ? 'bg-accent text-accent-foreground cursor-pointer'
                                  : 'hover:bg-accent/60 cursor-pointer'
                        }`}
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseEnter={() => {
                            if (!isAdded) {
                                onHighlightChange(index);
                            }
                        }}
                        onClick={() => {
                            if (!isAdded) {
                                onSelectContact(contact.email);
                            }
                        }}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold">{contact.name}</p>
                            {isAdded && <span className="text-muted-foreground text-[10px]">Added</span>}
                        </div>
                        <p className="text-muted-foreground text-xs">{contact.email}</p>
                    </div>
                );
            })}
        </div>
    );
};

export default SearchToEmailPopup;
