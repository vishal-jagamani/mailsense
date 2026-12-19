'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import React from 'react';

import { LegalPageLayoutProps } from '@shared/types';
import { Button } from '@shared/ui/button';

const LegalDocumentLayout: React.FC<LegalPageLayoutProps> = ({ title, subtitle, lastUpdated, sections }) => {
    const router = useRouter();
    const { theme, setTheme } = useTheme();

    return (
        <>
            <main className="relative mx-auto max-w-4xl space-y-6 px-4 py-12">
                <div className="space-y-2 border-b pb-6">
                    <Button
                        variant="link"
                        onClick={() => router.back()}
                        className="text-muted-foreground hover:text-foreground cursor-pointer p-0 text-sm underline-offset-4 hover:underline"
                    >
                        &larr; Back to MailSense
                    </Button>
                    <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                    <p className="text-muted-foreground text-base">{subtitle}</p>
                    <p className="text-muted-foreground text-xs">Last updated: {lastUpdated}</p>
                </div>

                <div className="space-y-8">
                    {sections.map((section) => (
                        <div key={section.id} className="space-y-4">
                            <div className="space-y-2">
                                <p className="text-lg font-semibold">{section.title}</p>
                                <p className="text-muted-foreground text-sm">{section.summary}</p>
                            </div>
                            <ul className="list-disc space-y-2 pl-5">
                                {section.bullets.map((bullet) => (
                                    <li key={bullet} className="text-muted-foreground text-sm">
                                        {bullet}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </main>
            <Button
                className="fixed top-5 right-4 z-50 cursor-pointer sm:right-10"
                aria-label="Toggle theme"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
                {theme === 'dark' ? <Sun size={10} /> : <Moon size={10} />}
            </Button>
        </>
    );
};

export default LegalDocumentLayout;
