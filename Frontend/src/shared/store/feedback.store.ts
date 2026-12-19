import { FeedbackModalPrefill, FeedbackModalStore } from '@shared/types';
import { create } from 'zustand';

export const useFeedbackStore = create<FeedbackModalStore>((set) => ({
    isOpen: false,
    prefill: null,
    openFeedbackModal: (prefill?: FeedbackModalPrefill) => set({ isOpen: true, prefill: prefill ?? null }),
    closeFeedbackModal: () => set({ isOpen: false, prefill: null }),
}));
