'use client';

import { ExternalLink, Mail, Send } from 'lucide-react';
import React, { useState } from 'react';

import { APP_VERSION, GITHUB_REPO_URL, SUPPORT_EMAIL } from '@config/config';
import { FEEDBACK_CATEGORY } from '@mailsense/types';
import { useAuthStore } from '@shared/store';
import { Button } from '@shared/ui/button';
import { DialogFooter } from '@shared/ui/dialog';
import { Input } from '@shared/ui/input';
import { Label } from '@shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/ui/select';
import { useSubmitFeedbackMutation } from '../api/feedback.mutations';
import { FEEDBACK_CATEGORY_OPTIONS, FEEDBACK_LIMITS } from '../constants';
import { FeedbackFormErrors, FeedbackFormProps, FeedbackFormValues } from '../types';
import { validateFeedbackForm } from '../utils';

export const FeedbackForm: React.FC<FeedbackFormProps> = ({ prefill, onClose }) => {
    const userEmail = useAuthStore((state) => state.user?.email ?? '');
    const { mutate: submitFeedback, isPending } = useSubmitFeedbackMutation();

    const [values, setValues] = useState<FeedbackFormValues>({
        category: prefill?.category ?? FEEDBACK_CATEGORY.BUG_REPORT,
        title: prefill?.title ?? '',
        description: '',
        contactEmail: userEmail,
    });
    const [errors, setErrors] = useState<FeedbackFormErrors>({});

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        const validationErrors = validateFeedbackForm(values);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }
        setErrors({});

        const diagnostics = {
            pageUrl: typeof window !== 'undefined' ? window.location.pathname : '/',
            appVersion: APP_VERSION,
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
            traceId: prefill?.traceId,
        };

        submitFeedback(
            {
                category: values.category,
                title: values.title.trim(),
                description: values.description.trim(),
                contactEmail: values.contactEmail.trim() || undefined,
                diagnostics,
            },
            { onSuccess: () => onClose() },
        );
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
                <Label htmlFor="feedback-category">Category</Label>
                <Select value={values.category} onValueChange={(value) => setValues((prev) => ({ ...prev, category: value as FEEDBACK_CATEGORY }))}>
                    <SelectTrigger id="feedback-category" className="w-full">
                        <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                        {FEEDBACK_CATEGORY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-1.5">
                <Label htmlFor="feedback-title">Summary</Label>
                <Input
                    id="feedback-title"
                    value={values.title}
                    maxLength={FEEDBACK_LIMITS.TITLE_MAX}
                    placeholder="Short summary of your issue or idea"
                    onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
                    aria-invalid={Boolean(errors.title)}
                />
                {errors.title && <p className="text-destructive text-xs">{errors.title}</p>}
            </div>

            <div className="space-y-1.5">
                <Label htmlFor="feedback-description">Details</Label>
                <textarea
                    id="feedback-description"
                    rows={4}
                    value={values.description}
                    maxLength={FEEDBACK_LIMITS.DESCRIPTION_MAX}
                    placeholder="Steps to reproduce, expected behavior, or feature details..."
                    onChange={(event) => setValues((prev) => ({ ...prev, description: event.target.value }))}
                    aria-invalid={Boolean(errors.description)}
                    className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 flex min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                />
                {errors.description && <p className="text-destructive text-xs">{errors.description}</p>}
            </div>

            <div className="space-y-1.5">
                <Label htmlFor="feedback-email">Contact Email (optional)</Label>
                <Input
                    id="feedback-email"
                    type="email"
                    value={values.contactEmail}
                    placeholder="you@example.com"
                    onChange={(event) => setValues((prev) => ({ ...prev, contactEmail: event.target.value }))}
                    aria-invalid={Boolean(errors.contactEmail)}
                />
                {errors.contactEmail && <p className="text-destructive text-xs">{errors.contactEmail}</p>}
            </div>

            {prefill?.traceId && (
                <p className="bg-muted text-muted-foreground rounded-md px-2.5 py-1.5 font-mono text-xs">Attached Trace ID: {prefill.traceId}</p>
            )}

            <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>Prefer direct channels?</span>
                <div className="flex items-center gap-3">
                    <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-foreground inline-flex items-center gap-1 underline underline-offset-2">
                        <Mail className="h-3 w-3" /> Email Support
                    </a>
                    <a
                        href={`${GITHUB_REPO_URL}/issues/new`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-foreground inline-flex items-center gap-1 underline underline-offset-2"
                    >
                        <ExternalLink className="h-3 w-3" /> GitHub Issue
                    </a>
                </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                    Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                    <Send className="h-4 w-4" />
                    {isPending ? 'Submitting...' : 'Submit Feedback'}
                </Button>
            </DialogFooter>
        </form>
    );
};
