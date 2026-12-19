'use client';

import dynamic from 'next/dynamic';
import React, { Suspense } from 'react';

import APILoader from '@shared/components/apiLoader';
import EmptyState from '@shared/components/EmptyState';
import Loader from '@shared/components/loader';
import { useFoldersPage } from '../hooks';

const FolderHeader = dynamic(() => import('../components/header'));
const FolderBody = dynamic(() => import('../components/body'));

const FoldersPage: React.FC = () => {
    const {
        accounts: { data: accountsData, loading: accountsDataLoading },
        folders: { data: foldersData, isLoading: foldersLoading },
        states: { pageSize, searchText, currentPage },
        setters: { setPage, setFilter, setSearchText },
        actions: { handlePageSizeChange },
    } = useFoldersPage();

    if (!accountsDataLoading && accountsData && accountsData.length === 0) {
        return (
            <div className="flex h-full p-4 pt-0">
                <EmptyState description="Connect your Gmail or Outlook mailbox to start managing your folders." showConnectAccountCTA={true} />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2 px-1">
            <APILoader show={foldersLoading} />
            <FolderHeader filter={null} onFilterChange={(filter) => setFilter(filter)} searchText={searchText} setSearchText={setSearchText} />
            <FolderBody
                tableData={foldersData?.data || []}
                size={pageSize}
                page={currentPage}
                total={foldersData?.total || 0}
                onPageChange={(page) => setPage(page)}
                onPageSizeChange={handlePageSizeChange}
            />
        </div>
    );
};

const FoldersPageWrapper = () => (
    <Suspense fallback={<Loader />}>
        <FoldersPage />
    </Suspense>
);

export default FoldersPageWrapper;
