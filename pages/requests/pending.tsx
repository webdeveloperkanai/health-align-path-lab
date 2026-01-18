import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import Head from 'next/head';
import LabLayout from '@/components/lab/LabLayout';
import PendingSampleList from '@/components/lab/PendingSampleList';

const PendingRequests: NextPageWithLayout = () => {
    return (
        <>
            <Head>
                <title>Pending Samples | Lab Portal</title>
            </Head>
            <PendingSampleList />
        </>
    );
};

PendingRequests.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default PendingRequests;
