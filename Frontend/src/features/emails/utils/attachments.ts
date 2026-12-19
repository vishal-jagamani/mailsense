import { DownloadAttachmentParams, PreviewAttachmentParams } from '@features/emails/types';
import { axiosClient, EMAILS_API_ENDPOINTS } from '@shared/api';
import { trackUserAction } from '@shared/monitoring';
import { toast } from 'sonner';

const BLOB_REVOKE_DELAY_MS = 1500;

const resolveBlobType = (headerContentType: string | undefined, fallbackMimeType?: string, rawBlob?: Blob): string => {
    const normalizedHeader = (headerContentType || '').split(';')[0].trim();
    if (normalizedHeader && normalizedHeader !== 'application/octet-stream') {
        return normalizedHeader;
    }
    if (fallbackMimeType) {
        return fallbackMimeType;
    }
    if (rawBlob?.type) {
        return rawBlob.type;
    }
    return 'application/octet-stream';
};

const extractFilenameFromDisposition = (disposition?: string): string | undefined => {
    if (!disposition) return undefined;
    const utf8Match = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(disposition);
    if (utf8Match?.[1]) {
        return decodeURIComponent(utf8Match[1].trim());
    }
    const asciiMatch = /filename\s*=\s*"([^"]+)"/i.exec(disposition);
    return asciiMatch?.[1]?.trim() || undefined;
};

const fetchAttachmentBlob = async (emailId: string, attachmentId: string, mimeType: string) => {
    const endpoint = EMAILS_API_ENDPOINTS.ATTACHMENT(emailId, encodeURIComponent(attachmentId));
    const response = await axiosClient.get<Blob>(endpoint, { responseType: 'blob' });

    if (!response.data || response.data.size === 0) {
        throw new Error('Empty attachment response');
    }

    const contentType = resolveBlobType(response.headers['content-type'] as string | undefined, mimeType, response.data);
    const headerFilename = extractFilenameFromDisposition(response.headers['content-disposition'] as string | undefined);
    const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: contentType }));

    return { blobUrl, headerFilename };
};

export const handleDownload = async ({ emailId, attachmentId, filename, mimeType, setLoadingAttId }: DownloadAttachmentParams) => {
    try {
        setLoadingAttId(attachmentId);
        const { blobUrl, headerFilename } = await fetchAttachmentBlob(emailId, attachmentId, mimeType);
        const resolvedFilename = filename && filename !== 'attachment' ? filename : headerFilename || filename || 'attachment';

        const link = document.createElement('a');
        link.href = blobUrl;
        link.setAttribute('download', resolvedFilename);
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => window.URL.revokeObjectURL(blobUrl), BLOB_REVOKE_DELAY_MS);
    } catch (err) {
        toast.error('Failed to download attachment');
        trackUserAction('api.error', `Attachment download failed: ${err}`, 'error');
    } finally {
        setLoadingAttId(null);
    }
};

export const handlePreview = async ({
    emailId,
    attachmentId,
    filename,
    mimeType,
    setLoadingAttId,
    setPreviewAttachment,
}: PreviewAttachmentParams) => {
    try {
        setLoadingAttId(attachmentId);
        const { blobUrl } = await fetchAttachmentBlob(emailId, attachmentId, mimeType);
        setPreviewAttachment((prev) => {
            if (prev?.url) {
                window.URL.revokeObjectURL(prev.url);
            }
            return { url: blobUrl, filename };
        });
    } catch (err) {
        toast.error('Failed to preview attachment');
        trackUserAction('api.error', `Attachment preview failed: ${err}`, 'error');
    } finally {
        setLoadingAttId(null);
    }
};
