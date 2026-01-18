import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import Head from 'next/head';
import LabLayout from '@/components/lab/LabLayout';
import CollectedSampleList from '@/components/lab/CollectedSampleList';

const CollectedRequests: NextPageWithLayout = () => {
    return (
        <>
            <Head>
                <title>Samples Collected | Lab Portal</title>
            </Head>
            <CollectedSampleList />
        </>
    );
};

CollectedRequests.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default CollectedRequests;
