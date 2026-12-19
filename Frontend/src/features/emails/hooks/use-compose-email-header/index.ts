import { useState } from 'react';

import { UseComposeEmailHeaderParams, UseComposeEmailHeaderReturn } from '@features/emails/types';
import { SearchOtherContactsResponse } from '@mailsense/types';

const EMAIL_ADDRESS_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const useComposeEmailHeader = (params: UseComposeEmailHeaderParams): UseComposeEmailHeaderReturn => {
    const {
        selectedEmails,
        toEmailSearchText,
        isToFocused,
        setIsToFocused,
        debouncedToEmailSearchText,
        searchOtherContactsData,
        isSearchingContacts = false,
        setComposeEmailBody,
        setToEmailSearchText,
    } = params;

    const [highlightedIndex, setHighlightedIndex] = useState<number>(0);

    const trimmedSearch = toEmailSearchText.trim();
    const isQueryReady = isToFocused && !isSearchingContacts && trimmedSearch.length > 2 && debouncedToEmailSearchText?.trim() === trimmedSearch;
    const dropdownContacts = isQueryReady ? (searchOtherContactsData?.data ?? []) : [];
    const addedEmailSet = new Set(selectedEmails.map((email) => email.toLowerCase()));

    const isHighlightedValid =
        highlightedIndex >= 0 &&
        highlightedIndex < dropdownContacts.length &&
        !addedEmailSet.has(dropdownContacts[highlightedIndex].email.toLowerCase());
    const safeHighlightedIndex = isHighlightedValid
        ? highlightedIndex
        : dropdownContacts.findIndex((contact) => !addedEmailSet.has(contact.email.toLowerCase()));

    const handleSelectContact = (email: string) => {
        if (addedEmailSet.has(email.toLowerCase())) {
            return;
        }
        setComposeEmailBody((prev) => {
            if (prev.to.some((existing) => existing.toLowerCase() === email.toLowerCase())) {
                return prev;
            }
            return { ...prev, to: [...prev.to, email] };
        });
        setToEmailSearchText('');
        setHighlightedIndex(0);
    };

    const findAdjacentEnabledIndex = (
        contacts: SearchOtherContactsResponse[],
        addedEmailSet: Set<string>,
        startIndex: number,
        step: 1 | -1,
    ): number => {
        const total = contacts.length;
        if (total === 0 || startIndex < 0) {
            return -1;
        }

        for (let offset = 1; offset <= total; offset += 1) {
            const candidateIndex = (startIndex + offset * step + total) % total;
            if (!addedEmailSet.has(contacts[candidateIndex].email.toLowerCase())) {
                return candidateIndex;
            }
        }

        return -1;
    };

    const handleToKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
        if (e.key === 'ArrowDown' && safeHighlightedIndex >= 0) {
            e.preventDefault();
            setHighlightedIndex(findAdjacentEnabledIndex(dropdownContacts, addedEmailSet, safeHighlightedIndex, 1));
            return;
        }
        if (e.key === 'ArrowUp' && safeHighlightedIndex >= 0) {
            e.preventDefault();
            setHighlightedIndex(findAdjacentEnabledIndex(dropdownContacts, addedEmailSet, safeHighlightedIndex, -1));
            return;
        }
        if (e.key === 'Escape') {
            setIsToFocused(false);
            return;
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            if (dropdownContacts.length > 0) {
                const selectedContact = safeHighlightedIndex >= 0 ? dropdownContacts[safeHighlightedIndex] : undefined;
                if (selectedContact) {
                    handleSelectContact(selectedContact.email);
                }
                return;
            }
            if (isQueryReady && EMAIL_ADDRESS_REGEX.test(trimmedSearch)) {
                handleSelectContact(trimmedSearch);
            }
        }
    };

    return {
        states: { dropdownContacts, safeHighlightedIndex },
        setters: { setHighlightedIndex },
        actions: { handleSelectContact, handleToKeyDown },
    };
};
