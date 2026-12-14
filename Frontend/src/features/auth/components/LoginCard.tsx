'use client';

import Link from 'next/link';
import React from 'react';

import { trackGaEvent } from '@shared/analytics';
import { AUTH0_URLS } from '@shared/api';
import { LEGAL_LABELS, ROUTES } from '@shared/constants';
import { Button } from '@shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@shared/ui/card';

const LoginCard: React.FC = () => {
    return (
        <Card className="z-1 mx-4 min-h-48 w-full max-w-md justify-around rounded-2xl border-0">
            <CardHeader>
                <CardTitle>{LEGAL_LABELS.LOGIN_CARD.TITLE}</CardTitle>
                <CardDescription>{LEGAL_LABELS.LOGIN_CARD.DESCRIPTION}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex w-full flex-col items-center gap-4">
                    <Link href={AUTH0_URLS.LOGIN} className="w-full" onClick={() => trackGaEvent('login_initiated', { method: 'auth0' })}>
                        <Button className="w-full cursor-pointer">Login</Button>
                    </Link>
                    <p className="text-muted-foreground text-center text-xs leading-relaxed">
                        {LEGAL_LABELS.TERMS}{' '}
                        <Link href={ROUTES.TERMS} className="text-foreground underline underline-offset-4">
                            Terms
                        </Link>{' '}
                        and{' '}
                        <Link href={ROUTES.PRIVACY} className="text-foreground underline underline-offset-4">
                            Privacy Policy
                        </Link>
                        . {LEGAL_LABELS.PRIVACY_POLICY}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
};

export default LoginCard;
