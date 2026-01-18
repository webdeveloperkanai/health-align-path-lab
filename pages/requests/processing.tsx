import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import Head from 'next/head';
import LabLayout from '@/components/lab/LabLayout';
import ProcessingSampleList from '@/components/lab/ProcessingSampleList';

const ProcessingRequests: NextPageWithLayout = () => {
    return (
        <>
            <Head>
                <title>Processing Requests | Lab Portal</title>
            </Head>
            <ProcessingSampleList />
        </>
    );
};

ProcessingRequests.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default ProcessingRequests;
