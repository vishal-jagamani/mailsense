'use client';

import { KeyRound, LockKeyhole, Sparkles, Trash2 } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

import { ROUTES, SETTINGS_ABOUT_LABELS } from '@shared/constants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@shared/ui/card';

const AboutBody: React.FC = () => {
    return (
        <div className="grid gap-3 md:grid-cols-2">
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <LockKeyhole className="size-5 text-blue-500" />
                        {SETTINGS_ABOUT_LABELS.AUTHENTICATION.TITLE}
                    </CardTitle>
                    <CardDescription>{SETTINGS_ABOUT_LABELS.AUTHENTICATION.SUBTITLE}</CardDescription>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm leading-relaxed">
                    {SETTINGS_ABOUT_LABELS.AUTHENTICATION.DESCRIPTION}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Sparkles className="size-5 text-indigo-500" />
                        {SETTINGS_ABOUT_LABELS.AI.TITLE}
                    </CardTitle>
                    <CardDescription>{SETTINGS_ABOUT_LABELS.AI.SUBTITLE}</CardDescription>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm leading-relaxed">
                    {SETTINGS_ABOUT_LABELS.AI.DESCRIPTION}{' '}
                    <Link href={`${ROUTES.SETTINGS}/ai`} className="text-foreground underline underline-offset-4">
                        {SETTINGS_ABOUT_LABELS.AI.LINK_TEXT}
                    </Link>
                    .
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <KeyRound className="size-5 text-green-500" />
                        {SETTINGS_ABOUT_LABELS.OAUTH.TITLE}
                    </CardTitle>
                    <CardDescription>{SETTINGS_ABOUT_LABELS.OAUTH.SUBTITLE}</CardDescription>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm leading-relaxed">
                    {SETTINGS_ABOUT_LABELS.OAUTH.DESCRIPTION1}{' '}
                    <Link href={ROUTES.ACCOUNTS} className="text-foreground underline underline-offset-4">
                        {SETTINGS_ABOUT_LABELS.OAUTH.LINK_TEXT}
                    </Link>{' '}
                    {SETTINGS_ABOUT_LABELS.OAUTH.DESCRIPTION2}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Trash2 className="size-5 text-red-500" />
                        {SETTINGS_ABOUT_LABELS.GDPR.TITLE}
                    </CardTitle>
                    <CardDescription>{SETTINGS_ABOUT_LABELS.GDPR.SUBTITLE}</CardDescription>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm leading-relaxed">
                    {SETTINGS_ABOUT_LABELS.GDPR.DESCRIPTION1}{' '}
                    <Link href={`${ROUTES.SETTINGS}/profile`} className="text-foreground underline underline-offset-4">
                        {SETTINGS_ABOUT_LABELS.GDPR.LINK_TEXT}
                    </Link>{' '}
                    {SETTINGS_ABOUT_LABELS.GDPR.DESCRIPTION2}
                </CardContent>
            </Card>
        </div>
    );
};

export default AboutBody;
