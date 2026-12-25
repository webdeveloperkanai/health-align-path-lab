import type { ReactElement } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Phone } from 'lucide-react';
import { toast } from 'react-toastify';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, Figures, Notice, PageHead, Panel, Tag, rupees, useRows } from '@/components/kit';
import { STATUS, billMoney, bills, list, printBill, toPrint, when, type Bill, type Row } from '@/lib/lab';

const Patient: NextPageWithLayout = () => {
    const router = useRouter();
    return router.isReady ? <Visits key={String(router.query.id)} phone={String(router.query.id)} /> : null;
};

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
            <div className="space-y-5">
                {visits.map((v) => (
                    <Panel key={v.id} title={when(v.at)} action={v.status !== 'awaiting_call' && <Btn kind="plain" onClick={() => printBill(toPrint(v, entries)).catch((e) => toast.error(e.message))}>Print bill</Btn>}>
                        <ul className="divide-y divide-line">
                            {v.items.map((t) => (
                                <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm">
                                    <span className="min-w-44 flex-1 font-semibold">{t.test_name || 'Prescription, tests not set yet'}</span>
                                    {t.total_amount && <span className="tabular-nums">{rupees(t.total_amount)}</span>}
                                    <Tag>{STATUS[t.status] ?? t.status}</Tag>
                                    {t.status === 'completed' && (!t.report_payload && /^https?:/.test(t.report_url ?? '') ? <a href={t.report_url} target="_blank" rel="noreferrer" className="ha-btn ha-btn-quiet">Open report</a> : <Link href={`/reports/${t.id}`} className="ha-btn ha-btn-quiet">Open report</Link>)}
                                    {['sample_collected', 'processing', 'pending'].includes(t.status) && <Link href={`/requests/generate/${t.id}`} className="ha-btn ha-btn-quiet">Enter results</Link>}
                                    {t.status === 'awaiting_call' && <Link href="/requests/prescriptions" className="ha-btn ha-btn-quiet">Open prescription</Link>}
                                </li>
                            ))}
                        </ul>
                    </Panel>
                ))}
            </div>
        </>
    );
}
Patient.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Patient;
