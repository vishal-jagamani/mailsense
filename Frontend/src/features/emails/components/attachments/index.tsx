'use client';

import React, { useEffect, useRef, useState } from 'react';

import { AttachmentListProps, PreviewAttachmentState } from '@features/emails/types';
import { handleDownload, handlePreview } from '@features/emails/utils/attachments';
import { Download, Eye, Loader2 } from 'lucide-react';
import AttachmentPreview from './AttachmentPreview';

const AttachmentList: React.FC<AttachmentListProps> = ({ emailId, attachments }) => {
    const [previewAttachment, setPreviewAttachment] = useState<PreviewAttachmentState | null>(null);
    const [loadingAttId, setLoadingAttId] = useState<string | null>(null);
    const activePreviewUrlRef = useRef<string | null>(null);

    useEffect(() => {
        activePreviewUrlRef.current = previewAttachment?.url ?? null;
    }, [previewAttachment]);

    useEffect(() => {
        return () => {
            if (activePreviewUrlRef.current) {
                window.URL.revokeObjectURL(activePreviewUrlRef.current);
            }
        };
    }, []);

    if (!attachments || attachments.length === 0) return null;

    const closePreview = () => {
        if (previewAttachment?.url) {
            window.URL.revokeObjectURL(previewAttachment.url);
        }
        setPreviewAttachment(null);
    };

    return (
        <div className="mt-4 border-t border-gray-100 p-4 dark:border-gray-800">
            <h4 className="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                Attachments ({attachments.length})
            </h4>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {attachments.map((att) => {
                    const isImage = (att.mimeType || '').toLowerCase().startsWith('image/');
                    const isLoading = loadingAttId === att.attachmentId;

                    return (
                        <div
                            key={att.attachmentId}
                            className="group flex items-center justify-between rounded-lg border border-sky-700 bg-sky-900 p-3"
                        >
                            <span className="truncate text-xs font-medium">{att.filename}</span>
                            <div className="ml-2 flex items-center gap-1">
                                {isLoading ? (
                                    <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                                ) : (
                                    <>
                                        {isImage && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handlePreview({
                                                        emailId,
                                                        attachmentId: att.attachmentId,
                                                        filename: att.filename,
                                                        mimeType: att.mimeType,
                                                        setLoadingAttId,
                                                        setPreviewAttachment,
                                                    })
                                                }
                                                className="cursor-pointer rounded p-1.5 hover:bg-sky-700"
                                                aria-label={`Preview ${att.filename}`}
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDownload({
                                                    emailId,
                                                    attachmentId: att.attachmentId,
                                                    filename: att.filename,
                                                    mimeType: att.mimeType,
                                                    setLoadingAttId,
                                                })
                                            }
                                            className="cursor-pointer rounded p-1.5 hover:bg-sky-700"
                                            aria-label={`Download ${att.filename}`}
                                        >
                                            <Download className="h-3.5 w-3.5" />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <AttachmentPreview previewUrl={previewAttachment?.url ?? null} filename={previewAttachment?.filename} closePreview={closePreview} />
        </div>
    );
};

export default AttachmentList;
