'use client';

import React from 'react';

import AboutBody from '@features/settings/components/about/AboutBody';
import AboutFooter from '@features/settings/components/about/AboutFooter';
import AboutHeader from '@features/settings/components/about/AboutHeader';

const AboutSettings: React.FC = () => {
    return (
        <div className="flex h-[calc(100vh-130px)] w-full scrollbar-none flex-col space-y-3 overflow-y-auto">
            <AboutHeader />
            <AboutBody />
            <AboutFooter />
        </div>
    );
};

export default AboutSettings;
