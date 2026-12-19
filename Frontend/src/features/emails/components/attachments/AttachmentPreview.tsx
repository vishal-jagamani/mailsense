'use client';

import { X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';

import { AttachmentPreviewProps } from '@features/emails/types';

const AttachmentPreview: React.FC<AttachmentPreviewProps> = ({ previewUrl, filename, closePreview }) => {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!previewUrl) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closePreview();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [previewUrl, closePreview]);

    if (!previewUrl || typeof document === 'undefined') return null;

    const hasRenderError = failedUrl === previewUrl;

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label={filename ? `Preview ${filename}` : 'Attachment Image Preview'}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    closePreview();
                }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
            <div className="relative flex h-fit max-h-[85vh] w-fit max-w-[90vw] items-center justify-center overflow-hidden rounded-xl bg-black/90">
                <button
                    type="button"
                    onClick={closePreview}
                    className="absolute top-3 right-3 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus:outline-none"
                    aria-label="Close preview"
                >
                    <X className="size-5" />
                </button>
                {hasRenderError ? (
                    <div className="flex min-h-45 min-w-65 flex-col items-center justify-center gap-2 p-8 text-center text-sm text-white/80">
                        <p>Unable to render image preview{filename ? ` for ${filename}` : ''}.</p>
                    </div>
                ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                        src={previewUrl}
                        alt={filename || 'Preview'}
                        onError={() => {
                            setFailedUrl(previewUrl);
                            toast.error('Unable to render image preview');
                        }}
                        className="block h-auto max-h-[85vh] w-auto max-w-[90vw] rounded-xl object-contain"
                    />
                )}
            </div>
        </div>,
        document.body,
    );
};

export default AttachmentPreview;
