import type { ReactElement } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import Report, { readResults } from '@/components/Report';
import { Btn, Notice, PageHead, useRows } from '@/components/kit';
import { myLab, visitOf, type Bill } from '@/lib/lab';

const ReportPage: NextPageWithLayout = () => {
    const router = useRouter();
    return router.isReady ? <View key={String(router.query.id)} id={String(router.query.id)} /> : null;
};

function View({ id }: { id: string }) {
    const router = useRouter();
    const { rows, error, reload } = useRows(async () => [{ bill: await visitOf(id), lab: await myLab() }]);
    if (error) return <Notice error title={error} action={<Btn kind="plain" onClick={reload}>Try again</Btn>} />;
    if (!rows) return <Notice title="Loading…" />;
    const bill = rows[0].bill as Bill, results = readResults(bill.items), file = bill.items.find((i) => /^https?:/.test(i.report_url ?? ''))?.report_url;
    if (!Object.values(results.tests).some((t) => t.length)) return file
        ? <Notice title={`Report of ${bill.patient_name}`} action={<a href={file} target="_blank" rel="noreferrer" className="ha-btn ha-btn-primary">Open the uploaded report</a>} />
        : <Notice title="This visit has no report yet" action={<Btn onClick={() => router.push(`/requests/generate/${id}`)}>Enter results</Btn>} />;

    return (
        <>
            <Head><style>{'@page{size:A4;margin:12mm}'}</style></Head>
            <PageHead title={`Report of ${bill.patient_name}`} about={bill.tests}>
                <Btn kind="plain" onClick={() => router.push(`/requests/generate/${id}`)}>Correct results</Btn><Btn onClick={() => window.print()}>Print or save as PDF</Btn>
            </PageHead>
            <div className="overflow-x-auto"><div className="ha-panel mx-auto w-full max-w-[210mm] p-4 sm:p-8 print:max-w-none print:border-0 print:p-0 print:shadow-none"><Report lab={rows[0].lab} bill={bill} results={results} /></div></div>
        </>
    );
}
ReportPage.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default ReportPage;
