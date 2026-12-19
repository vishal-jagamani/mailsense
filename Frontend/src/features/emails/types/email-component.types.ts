import {
    AccountAttributes,
    APIResponse,
    ComposeEmailRequestBody,
    EMAIL_AI_CATEGORY,
    EMAIL_AI_PRIORITY,
    EmailAttachment,
    EmailAttributes,
    FolderAttributes,
    SearchOtherContactsResponse,
    SuggestedReplyItem,
} from '@mailsense/types';

export interface EmailHeaderProps {
    accountId: string;
    email?: EmailAttributes;
}

export interface EmailBodyPreviewProps {
    html?: string | null;
    plain?: string | null;
}

export interface DeleteModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onDelete: () => void;
    title?: string;
    description?: string;
}

export interface ComposeEmailFooterProps {
    accountsData: AccountAttributes[];
    composeEmailBody: ComposeEmailRequestBody;
    setComposeEmailBody: (body: ComposeEmailRequestBody) => void;
    sendEmail: () => Promise<void>;
    handleClose: () => void;
    handleDiscardDraft: () => void;
    isUploadingAttachment: boolean;
    handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
}

export interface ComposeEmailHeaderProps {
    composeEmailBody: ComposeEmailRequestBody;
    setComposeEmailBody: React.Dispatch<React.SetStateAction<ComposeEmailRequestBody>>;
    isToFocused: boolean;
    setIsToFocused: React.Dispatch<React.SetStateAction<boolean>>;
    toEmailSearchText: string;
    setToEmailSearchText: React.Dispatch<React.SetStateAction<string>>;
    searchOtherContactsData: APIResponse<SearchOtherContactsResponse[]> | null;
    isSearchingContacts?: boolean;
    debouncedToEmailSearchText: string;
}

export interface SearchToEmailPopupProps {
    data: SearchOtherContactsResponse[];
    selectedEmails: string[];
    highlightedIndex: number;
    onSelectContact: (email: string) => void;
    onHighlightChange: (index: number) => void;
}

export interface RichTextEditorProps {
    content: string;
    onContentChange: (value: string) => void;
    placeholder?: string;
    editable?: boolean;
    className?: string;
}

export interface ThreadViewProps {
    account: AccountAttributes | undefined;
    emails: EmailAttributes[];
}

export interface AttachmentListProps {
    emailId: string;
    attachments: EmailAttachment[];
}

export interface PreviewAttachmentState {
    url: string;
    filename: string;
}

export interface AttachmentPreviewProps {
    previewUrl: string | null;
    filename?: string;
    closePreview: () => void;
}

export interface DownloadAttachmentParams {
    emailId: string;
    attachmentId: string;
    filename: string;
    mimeType: string;
    setLoadingAttId: React.Dispatch<React.SetStateAction<string | null>>;
}

export interface PreviewAttachmentParams {
    emailId: string;
    attachmentId: string;
    filename: string;
    mimeType: string;
    setLoadingAttId: React.Dispatch<React.SetStateAction<string | null>>;
    setPreviewAttachment: React.Dispatch<React.SetStateAction<PreviewAttachmentState | null>>;
}

export interface AttachmentBadgeProps {
    count?: number;
}

export interface ThreadViewHeaderBarProps {
    emailId: string;
    email: EmailAttributes;
    toggleExpand: (emailId: string) => void;
    isExpanded: boolean;
    accountEmailAddress: string;
}

export interface EmailBodyPreviewProps {
    readonly bodyPlain?: string;
    readonly bodyHtml?: string;
    readonly isExpanded?: boolean;
}

export interface MoveToFolderDropdownProps {
    emailIds: string[];
    selectedEmails?: EmailAttributes[];
    allEmails?: EmailAttributes[];
    accountId?: string;
    folders?: FolderAttributes[];
    currentFolderId?: string;
    onSuccess?: () => void;
    disabled?: boolean;
}

export interface KeyboardShortcutsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export interface EmailMenuBarOptionsProps {
    accountId: string;
    emailId: string;
    onManualUnreadOperation?: () => void;
}

export interface CategoryBadgeProps {
    category?: EMAIL_AI_CATEGORY | string | null;
    className?: string;
}

export interface CategoryStyle {
    label: string;
    className: string;
}

export interface PriorityFlagProps {
    priority?: EMAIL_AI_PRIORITY | string | null;
    className?: string;
    showNormal?: boolean;
}

export interface EmailAiSummaryCardProps {
    emailId: string;
    initialSummary?: string | null;
    className?: string;
}

export interface SuggestedRepliesBarProps {
    emailId: string;
    onSelectReply: (reply: SuggestedReplyItem) => void;
    className?: string;
}
