'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import React, { useEffect, useMemo } from 'react';

import { RichTextEditorProps } from '@features/emails/types';
import { useIsMobile } from '@shared/hooks';
import { getEditorExtensions } from './editor.config';

const RichTextEditor: React.FC<RichTextEditorProps> = ({
    content,
    onContentChange,
    placeholder = 'Write something...',
    editable = true,
    className = '',
}) => {
    const isMobile = useIsMobile();
    const extensions = useMemo(() => getEditorExtensions(placeholder), [placeholder]);

    const editor = useEditor({
        extensions,
        content,
        editable,
        editorProps: {
            attributes: {
                class: 'prose prose-sm max-w-none focus:outline-none h-full w-full',
            },
        },
        onUpdate: ({ editor }) => {
            onContentChange(editor.getHTML());
        },
        immediatelyRender: false,
    });

    // sync external value (important for edit/reset cases)
    useEffect(() => {
        if (editor && content !== editor.getHTML()) {
            editor.commands.setContent(content, { emitUpdate: false });
        }
    }, [content, editor]);

    if (!editor) return null;

    return (
        <div className={`flex h-full w-full flex-col overflow-auto ${className}`}>
            <EditorContent editor={editor} className={`h-full w-full ${isMobile ? 'text-xs' : 'text-sm'}`} />
        </div>
    );
};

export default RichTextEditor;
