import type { ReactElement } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, Figures, Notice, PageHead, Panel, Tag, rupees, useRows } from '@/components/kit';
import { STATUS, billMoney, bills, dayKey, list, myLab, when, type Bill, type Row } from '@/lib/lab';

const STAGES = [
    { label: 'New prescriptions', hint: 'Call the patient', href: '/requests/prescriptions', status: ['awaiting_call'] },
    { label: 'Samples to collect', hint: 'Booked and waiting', href: '/requests/pending', status: ['pending_sample'] },
    { label: 'Samples collected', hint: 'Ready for the machine', href: '/requests/collected', status: ['sample_collected'] },
    { label: 'In processing', hint: 'Results to enter', href: '/requests/processing', status: ['processing', 'pending'] },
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
            <Panel title="Latest requests" action={<Link href="/requests/all" className="text-sm font-semibold text-brand-700 hover:underline">All requests</Link>}>
                {!all.length ? <Notice title={rows ? 'No requests yet' : 'Loading…'} action={rows && <Btn onClick={() => router.push('/requests/new')}>Add the first request</Btn>} /> : (
                    <ul className="divide-y divide-line">
                        {all.slice(0, 7).map((b) => (
                            <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                                <Link href={b.status === 'awaiting_call' ? '/requests/prescriptions' : `/patients/${encodeURIComponent(b.patient_phone)}`} className="w-44 font-semibold hover:underline">{b.patient_name}</Link>
                                <span className="min-w-40 flex-1 truncate text-gray-600">{b.tests || 'Prescription, tests not set yet'}</span>
                                <span className="text-muted">{when(b.at)}</span>
                                <Tag>{STATUS[b.status] ?? b.status}</Tag>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        </>
    );
};
Dashboard.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Dashboard;
