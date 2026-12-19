'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import React from 'react';

import { AuroraBackgroundDemo } from '@shared/components/AuroraBackground';
import { Button } from '@shared/ui/button';
import LoginCard from '../components/LoginCard';

const IndexPage: React.FC = () => {
    const { theme, setTheme } = useTheme();

    return (
        <>
            <div className="flex h-screen w-screen items-center justify-center">
                <AuroraBackgroundDemo />
                <LoginCard />
            </div>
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

export default IndexPage;
