'use client';

import { ExternalLink } from 'lucide-react';
import React from 'react';

import { APP_VERSION, GITHUB_REPO_URL } from '@config/config';
import { SETTINGS_ABOUT_LABELS } from '@shared/constants';
import { Button } from '@shared/ui/button';

const AboutHeader: React.FC = () => {
    return (
        <>
            <div className="bg-card flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <h2 className="text-xl font-semibold tracking-tight">{SETTINGS_ABOUT_LABELS.HEADER.TITLE}</h2>
                        <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 font-mono text-xs font-medium">v{APP_VERSION}</span>
                    </div>
                    <p className="text-muted-foreground text-sm">{SETTINGS_ABOUT_LABELS.HEADER.DESCRIPTION}</p>
                </div>
                <Button variant="outline" size="sm" asChild>
                    <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer" className="gap-1.5">
                        {SETTINGS_ABOUT_LABELS.HEADER.BUTTON_TEXT}
                        <ExternalLink className="size-3.5" />
                    </a>
                </Button>
            </div>
        </>
    );
};

export default AboutHeader;
