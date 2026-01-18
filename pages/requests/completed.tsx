import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import Head from 'next/head';
import LabLayout from '@/components/lab/LabLayout';
import RequestList from '@/components/lab/RequestList';

const CompletedRequests: NextPageWithLayout = () => {
    return (
        <>
            <Head>
                <title>Completed Reports | Lab Portal</title>
            </Head>
            <RequestList
                title="Completed Reports"
                description="Finalized diagnostic reports ready for patients."
                initialStatus="completed"
                patientWise={true}
            />
        </>
    );
};

CompletedRequests.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default CompletedRequests;
