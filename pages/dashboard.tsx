import type { ReactElement } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, DataTable, Figures, Notice, PageHead, Tag, rupees, useRows, type Column } from '@/components/kit';
import { STATUS, billMoney, bills, dayKey, list, myLab, when, type Bill, type Row } from '@/lib/lab';

const STAGES = [
    { label: 'New prescriptions', hint: 'Call the patient', href: '/requests/prescriptions', status: ['awaiting_call'] },
    { label: 'Samples to collect', hint: 'Booked and waiting', href: '/requests/pending', status: ['pending_sample'] },
    { label: 'Samples collected', hint: 'Ready for the machine', href: '/requests/collected', status: ['sample_collected'] },
    { label: 'In processing', hint: 'Results to enter', href: '/requests/processing', status: ['processing', 'pending'] },
];

const testsOf = (b: Row) => String(b.tests || 'Prescription, tests not set yet'), stateOf = (b: Row) => String(STATUS[b.status] ?? b.status);
const LATEST: Column[] = [
    { key: 'patient_name', label: 'Patient', render: (b) => <Link href={b.status === 'awaiting_call' ? '/requests/prescriptions' : `/patients/${encodeURIComponent(b.patient_phone)}`} className="font-semibold hover:underline">{b.patient_name || 'Patient'}</Link> },
    { key: 'tests', label: 'Tests', value: testsOf },
    { key: 'at', label: 'Date', value: (b) => b.at.getTime() || 0, render: (b) => <span className="whitespace-nowrap">{when(b.at)}</span> },
    { key: 'status', label: 'Status', value: stateOf, render: (b) => <Tag>{stateOf(b)}</Tag> },
];

const Dashboard: NextPageWithLayout = () => {
    const router = useRouter();
    const { rows, error, reload } = useRows(async () => [{ all: bills(await list('lab_requests')), entries: await list('lab_transactions'), lab: await myLab() }]);
    const { all, entries, lab } = (rows?.[0] ?? { all: [], entries: [], lab: {} }) as { all: Bill[]; entries: Row[]; lab: Row };
    const today = dayKey(new Date()), month = today.slice(0, 7);
    const valid = all.filter((b) => !['cancelled', 'awaiting_call'].includes(b.status)), sum = (l: Bill[]) => rupees(l.reduce((n, b) => n + billMoney(b, entries).total, 0));
    const todays = valid.filter((b) => dayKey(b.at) === today);

    if (error) return <Notice error title={error} action={<Btn kind="plain" onClick={reload}>Try again</Btn>} />;
    return (
        <>
            <PageHead title={lab.name || 'Dashboard'} about={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}>
                <Btn onClick={() => router.push('/requests/new')}>New request</Btn>
            </PageHead>
            <h2 className="mb-3 font-semibold">Work to do</h2>
            <ol className="mb-6 grid overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-2 xl:grid-cols-4">
                {STAGES.map((s) => {
                    const n = all.filter((b) => s.status.includes(b.status)).length;
                    return (
                        <li key={s.href} className="border-b border-line last:border-b-0 sm:border-r xl:border-b-0">
                            <Link href={s.href} className="flex items-center gap-4 p-5 hover:bg-gray-50">
                                <span className={`grid h-12 min-w-12 place-items-center rounded-lg px-2 text-xl font-semibold tabular-nums ${n ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-500'}`}>{rows ? n : ''}</span>
                                <span><span className="block font-semibold">{s.label}</span><span className="text-sm text-muted">{s.hint}</span></span>
                            </Link>
                        </li>
                    );
                })}
            </ol>
            <Figures items={[
                { label: 'Visits today', value: todays.length },
                { label: 'Billed today', value: sum(todays) },
                { label: 'Billed this month', value: sum(valid.filter((b) => dayKey(b.at).startsWith(month))) },
                { label: 'Reports completed', value: all.filter((b) => b.status === 'completed').length, hint: 'All time' },
            ]} />
            <div className="mb-3 flex items-center justify-between gap-4"><h2 className="font-semibold">Latest requests</h2><Link href="/requests/all" className="text-sm font-semibold text-brand-700 hover:underline">All requests</Link></div>
            <DataTable name="latest-requests" rows={rows && all} columns={LATEST} empty={{ title: 'No requests yet', action: <Btn onClick={() => router.push('/requests/new')}>Add the first request</Btn> }} />
        </>
    );
};
Dashboard.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Dashboard;
