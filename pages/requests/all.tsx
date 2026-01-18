import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import Head from 'next/head';
import LabLayout from '@/components/lab/LabLayout';
import RequestList from '@/components/lab/RequestList';

const AllRequests: NextPageWithLayout = () => {
    return (
        <>
            <Head>
                <title>All Requests | Lab Portal</title>
            </Head>
            <RequestList
                title="All Requests"
                description="Complete history of all diagnostic requests."
                initialStatus="all"
                patientWise={true}
            />
        </>
    );
};

AllRequests.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default AllRequests;
