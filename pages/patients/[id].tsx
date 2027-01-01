import type { ReactElement } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Phone } from 'lucide-react';
import { toast } from 'react-toastify';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, DataTable, Figures, Notice, PageHead, Tag, rupees, useRows, type Column } from '@/components/kit';
import { STATUS, billMoney, bills, list, printBill, toPrint, when, type Bill, type Row } from '@/lib/lab';

const Patient: NextPageWithLayout = () => {
    const router = useRouter();
    return router.isReady ? <Visits key={String(router.query.id)} phone={String(router.query.id)} /> : null;
};

const stateOf = (t: Row) => String(STATUS[t.status] ?? t.status);
/** One line for each test. `visit` is the visit it belongs to, and the bill is for that whole visit. */
const TESTS: Column[] = [
    { key: 'at', label: 'Visit', value: (t) => t.visit.at.getTime() || 0, render: (t) => <span className="whitespace-nowrap">{when(t.visit.at)}</span> },
    { key: 'test_name', label: 'Test', value: (t) => String(t.test_name || 'Prescription, tests not set yet'), render: (t) => <span className="font-semibold">{t.test_name || 'Prescription, tests not set yet'}</span> },
    { key: 'total_amount', label: 'Amount', right: true, value: (t) => (t.total_amount ? Number(t.total_amount) : ''), render: (t) => (t.total_amount ? rupees(t.total_amount) : <span className="text-gray-400">Not set</span>) },
    { key: 'status', label: 'Status', value: stateOf, render: (t) => <Tag>{stateOf(t)}</Tag> },
];

function Visits({ phone }: { phone: string }) {
    const router = useRouter();
    const { rows, error, reload } = useRows(async () => bills(await list('lab_requests', `patient_phone = '${phone.replace(/[^\d+]/g, '')}' ORDER BY id DESC`)));
    const entries = useRows(() => list('lab_transactions')).rows ?? [];
    if (error) return <Notice error title={error} action={<Btn kind="plain" onClick={reload}>Try again</Btn>} />;
    if (!rows) return <Notice title="Loading…" />;
    const visits = rows as unknown as Bill[], p = visits[0] as Row | undefined;
    if (!p) return <Notice title="This patient has no visits" action={<Btn onClick={() => router.push('/patients')}>All patients</Btn>} />;
    const tests = visits.flatMap((v) => v.items);
    return (
        <>
            <PageHead title={p.patient_name} about={[p.patient_age && `${p.patient_age} years`, p.patient_gender].filter(Boolean).join(', ')}>
                <a href={`tel:${p.patient_phone}`} className="ha-btn ha-btn-plain"><Phone className="h-4 w-4" />{p.patient_phone}</a>
                <Btn onClick={() => router.push(`/requests/new?phone=${encodeURIComponent(p.patient_phone)}`)}>New request</Btn>
            </PageHead>
            <Figures items={[
                { label: 'Visits', value: visits.length }, { label: 'Tests', value: tests.length }, { label: 'Reports ready', value: tests.filter((t) => t.status === 'completed').length },
                { label: 'Billed', value: rupees(visits.filter((v) => !['cancelled', 'awaiting_call'].includes(v.status)).reduce((n, v) => n + billMoney(v, entries).total, 0)) },
            ]} />
            <h2 className="mb-3 font-semibold">Tests of all visits</h2>
            <DataTable name="patient-tests" rows={visits.flatMap((v) => v.items.map((t) => ({ ...t, visit: v })))} columns={TESTS} empty={{ title: 'No tests yet' }}
                actions={(t) => <>
                    {t.status === 'completed' && (!t.report_payload && /^https?:/.test(t.report_url ?? '') ? <a href={t.report_url} target="_blank" rel="noreferrer" className="ha-btn ha-btn-quiet">Open report</a> : <Link href={`/reports/${t.id}`} className="ha-btn ha-btn-quiet">Open report</Link>)}
                    {['sample_collected', 'processing', 'pending'].includes(t.status) && <Link href={`/requests/generate/${t.id}`} className="ha-btn ha-btn-quiet">Enter results</Link>}
                    {t.status === 'awaiting_call' && <Link href="/requests/prescriptions" className="ha-btn ha-btn-quiet">Open prescription</Link>}
                    {t.visit.status !== 'awaiting_call' && <Btn kind="plain" onClick={() => printBill(toPrint(t.visit, entries)).catch((e) => toast.error(e.message))}>Print bill</Btn>}
                </>} />
        </>
    );
}
Patient.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Patient;
