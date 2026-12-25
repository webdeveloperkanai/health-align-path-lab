import { useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { Btn, DataTable, Modal, PageHead, Tag, rupees, useRows, type Column } from '@/components/kit';
import { uploadFile } from '@/lib/haClient';
import { STATUS, bills, change, list, printBill, toPrint, when, type Bill } from '@/lib/lab';

export type Stage = 'all' | 'pending_sample' | 'sample_collected' | 'processing' | 'completed';
const TEXT: Record<Stage, { title: string; about: string; empty: string }> = {
    all: { title: 'All requests', about: 'Every visit with its tests and where it stands.', empty: 'No test requests yet' },
    pending_sample: { title: 'Samples to collect', about: 'Mark a visit when you have the sample.', empty: 'No samples to collect' },
    sample_collected: { title: 'Samples collected', about: 'Start processing when the sample reaches the machine.', empty: 'No collected samples are waiting' },
    processing: { title: 'In processing', about: 'Enter the results, or upload a report you already have.', empty: 'Nothing is in processing' },
    completed: { title: 'Completed reports', about: 'Finished reports. Patients who booked in the app see theirs there.', empty: 'No completed reports yet' },
};
const stageOf = (b: Bill): string => (b.status === 'pending' ? 'processing' : b.status);

/** One list for the whole path of a sample. Each stage shows the visits that wait there. */
export default function WorkList({ stage }: { stage: Stage }) {
    const router = useRouter();
    const [busy, setBusy] = useState('');
    const [upload, setUpload] = useState<Bill | null>(null);
    const { rows, error, reload } = useRows(async () => bills(await list('lab_requests')).filter((b) => b.status !== 'awaiting_call' && (stage === 'all' || stageOf(b) === stage)));

    const move = async (b: Bill, status: string, done: string) => {
        setBusy(b.id);
        try { await Promise.all(b.items.filter((i) => !['completed', 'cancelled'].includes(i.status)).map((i) => change('lab_requests', i.id, { status }))); toast.success(done); }
        catch (e) { toast.error((e as Error).message); }
        await reload();
        setBusy('');
    };
    const bill = async (b: Bill) => { try { await printBill(toPrint(b, b.invoice_id ? await list('lab_transactions', `invoice_id = '${String(b.invoice_id).replace(/[^\w-]/g, '')}'`) : [])); } catch (e) { toast.error((e as Error).message); } };

    const columns: Column[] = [
        { key: 'patient_name', label: 'Patient', value: (b) => `${b.patient_name} ${b.patient_phone}`, render: (b) => <><p className="whitespace-nowrap font-semibold">{b.patient_name}</p><p className="text-muted">{[b.patient_phone, b.patient_age && `${b.patient_age} years`, b.patient_gender].filter(Boolean).join(', ')}</p></> },
        { key: 'tests', label: 'Tests', value: (b) => `${b.tests} ${b.doctor_name ?? ''}`, render: (b) => <div className="min-w-40"><p className="line-clamp-2">{b.tests || 'Not set'}</p>{b.doctor_name && !/^self$/i.test(b.doctor_name) && <p className="text-muted">Referred by {b.doctor_name}</p>}</div> },
        { key: 'at', label: 'Booked', value: (b) => b.at.toISOString(), render: (b) => <><p className="whitespace-nowrap">{when(b.at)}</p><p className="text-muted">{b.fromApp ? 'From the app' : b.invoice_id || 'At the counter'}</p></> },
        { key: 'total', label: 'Tests total', right: true, render: (b) => rupees(b.total) },
        ...(stage === 'all' ? [{ key: 'status', label: 'Status', value: (b: any) => STATUS[b.status] ?? b.status, render: (b: any) => <Tag>{STATUS[b.status] ?? b.status}</Tag> }] : []),
    ];
    const next = (b: Bill) => {
        const s = stageOf(b), wait = busy === b.id;
        if (s === 'pending_sample') return <Btn busy={wait} onClick={() => move(b, 'sample_collected', 'Moved to samples collected.')}>Sample collected</Btn>;
        if (s === 'sample_collected') return <Btn busy={wait} onClick={() => move(b, 'processing', 'Moved to processing.')}>Start processing</Btn>;
        if (s === 'processing') return <><Btn onClick={() => router.push(`/requests/generate/${b.items[0].id}`)}>Enter results</Btn><Btn kind="plain" onClick={() => setUpload(b)}>Upload report</Btn></>;
        if (s === 'completed') return <Btn onClick={() => openReport(b)}>Open report</Btn>;
        return null;
    };
    const openReport = (b: Bill) => { const url = String(b.items.find((i) => i.report_url)?.report_url ?? ''); if (/^https?:\/\//.test(url) && !b.items.some((i) => i.report_payload)) window.open(url, '_blank', 'noopener'); else void router.push(`/reports/${b.items[0].id}`); };

    const t = TEXT[stage];
    return (
        <>
            <PageHead title={t.title} about={t.about}><Btn onClick={() => router.push('/requests/new')}>New request</Btn></PageHead>
            <DataTable name={`requests-${stage}`} rows={rows} error={error} onRetry={reload} columns={columns} empty={{ title: t.empty }}
                filters={stage === 'all' ? ['pending_sample', 'sample_collected', 'processing', 'completed', 'cancelled'].map((s) => ({ label: STATUS[s], test: (b) => stageOf(b as Bill) === s })) : [{ label: 'From the app', test: (b) => b.fromApp }, { label: 'At the counter', test: (b) => !b.fromApp }]}
                actions={(b) => <>{next(b as Bill)}<Btn kind="quiet" onClick={() => bill(b as Bill)}>Bill</Btn></>} />
            {upload && <UploadReport bill={upload} onClose={() => setUpload(null)} onDone={reload} />}
        </>
    );
}

function UploadReport({ bill, onClose, onDone }: { bill: Bill; onClose: () => void; onDone: () => void }) {
    const [busy, setBusy] = useState(false), [error, setError] = useState('');
    const save = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const file = new FormData(e.currentTarget).get('file') as File;
        setBusy(true);
        setError('');
        try {
            const report_url = await uploadFile(file);
            await Promise.all(bill.items.filter((i) => i.status !== 'cancelled').map((i) => change('lab_requests', i.id, { status: 'completed', report_url, completed_at: new Date().toISOString() })));
            toast.success('Report saved.');
            onDone();
            onClose();
        } catch (x) { setError((x as Error).message); setBusy(false); }
    };
    return (
        <Modal title={`Report for ${bill.patient_name}`} onClose={onClose}>
            <form onSubmit={save}>
                <p className="text-sm text-gray-700">{bill.tests}</p>
                <label className="mt-4 block text-sm font-semibold">Report file<input type="file" name="file" required accept="image/png,image/jpeg,image/webp" className="ha-input mt-1.5" /></label>
                <p className="mt-1 text-xs text-muted">A photo or scan as JPG or PNG. It completes all tests of this visit.</p>
                {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
                <div className="mt-6 flex justify-end gap-2"><Btn kind="plain" onClick={onClose}>Cancel</Btn><Btn type="submit" busy={busy}>Upload report</Btn></div>
            </form>
        </Modal>
    );
}
