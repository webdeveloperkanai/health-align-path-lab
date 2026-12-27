import { useLiveEvents } from '@/lib/liveEvents';
import { useCallback, useEffect, useState, type ReactElement } from 'react';
import { Phone, Plus, X } from 'lucide-react';
import { toast } from 'react-toastify';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, Notice, PageHead } from '@/components/kit';
import { apiService } from '@/lib/ApiService';
import { haApi } from '@/lib/haClient';

type Row = Record<string, any>;
interface Line { id?: string; name: string; price: string }
const TIMES = ['07:00 AM - 09:00 AM', '09:00 AM - 11:00 AM', '11:00 AM - 01:00 PM', '04:00 PM - 06:00 PM'];
const field = 'ha-input';

/** Prescriptions sent from the patient app. The lab calls the patient, then enters what was agreed. */
const Prescriptions: NextPageWithLayout = () => {
    const [requests, setRequests] = useState<Row[]>([]);
    const [tests, setTests] = useState<Row[]>([]);
    const [message, setMessage] = useState('Loading…');

    const load = useCallback(async () => {
        const res = await apiService.read<Row>('lab_requests', "status = 'awaiting_call' ORDER BY id DESC");
        if (res.err) return setMessage(res.msg || 'The requests could not be loaded.');
        setRequests(res.data ?? []);
        setMessage(res.data?.length ? '' : 'No new prescriptions from the app');
    }, []);

    useEffect(() => {
        void load();
        void apiService.read<Row>('lab_tests', 'ORDER BY name').then((r) => setTests(r.data ?? []));
    }, [load]);
    useLiveEvents('lab_requests', load);

    return (
        <>
                        <PageHead title="New prescriptions" about="Call the patient, agree on the tests, price and time, then confirm. The patient can pay after that." />
            {message && <div className="ha-panel"><Notice title={message} /></div>}
            <datalist id="lab-tests">{tests.map((t) => <option key={t.id} value={t.name} />)}</datalist>
            <div className="space-y-6">{requests.map((r) => <Request key={r.id} request={r} tests={tests} onDone={load} />)}</div>
        </>
    );
};

function Request({ request: r, tests, onDone }: { request: Row; tests: Row[]; onDone: () => void }) {
    const [lines, setLines] = useState<Line[]>([{ name: '', price: '' }]);
    const [date, setDate] = useState<string>(r.booking_date ?? '');
    const [time, setTime] = useState<string>(r.booking_time || TIMES[0]);
    const [home, setHome] = useState(String(r.home_collection) === '1');
    const [busy, setBusy] = useState(false);

    const change = (n: number, value: Partial<Line>) => setLines((all) => all.map((l, i) => {
        if (i !== n) return l;
        const next = { ...l, ...value };
        const known = value.name === undefined ? undefined : tests.find((t) => t.name === value.name);
        if (value.name !== undefined) next.id = known ? String(known.id) : undefined;
        return known ? { ...next, price: String(Number(known.discount_price) || Number(known.price) || '') } : next;
    }));
    const sum = lines.reduce((n, l) => n + (Number(l.price) || 0), 0);
    const visit = home && sum <= 999 ? 150 : 0, tax = Math.round(sum * 0.05);

    const run = async (task: () => Promise<{ err?: boolean; msg?: string }>, done: string) => {
        setBusy(true);
        try {
            const res = await task();
            if (res.err) toast.error(res.msg || 'The request failed.');
            else { toast.success(done); onDone(); }
        } finally { setBusy(false); }
    };
    const confirm = () => run(() => haApi('lab/confirm', { id: r.id, tests: lines.filter((l) => l.name.trim()), date, time, home_collection: home }), 'Booking confirmed. The patient has been told.');
    const reject = () => {
        if (window.confirm(`Cancel the request of ${r.patient_name}?`)) void run(() => apiService.update('lab_requests', `id = ${r.id}`, { status: 'cancelled' }), 'Request cancelled.');
    };

    return (
        <section className="ha-panel grid p-5 gap-6 lg:grid-cols-2">
            <div className="space-y-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold">{r.patient_name}</h2>
                        <p className="text-gray-500">{[r.patient_age && `${r.patient_age} years`, r.patient_gender, `Request ${r.id}`].filter(Boolean).join(', ')}</p>
                    </div>
                    <a href={`tel:${r.patient_phone}`} className="ha-btn ha-btn-primary"><Phone className="w-4 h-4" />{r.patient_phone}</a>
                </div>
                {r.home_collection === '1' && <p>Collect from home: {r.address}</p>}
                {r.note && <p>Message: {r.note}</p>}
                {r.prescription_details && <pre className="whitespace-pre-wrap font-sans bg-gray-50 rounded-lg p-4">{r.prescription_details}</pre>}
                {r.prescription_url && (
                    <a href={r.prescription_url} target="_blank" rel="noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.prescription_url} alt="Prescription, opens in full size" className="max-h-96 rounded-lg border border-gray-200" />
                    </a>
                )}
            </div>
            <div className="space-y-3 text-sm">
                <h3 className="font-semibold">Agreed tests</h3>
                {lines.map((l, i) => (
                    <div key={i} className="flex gap-2">
                        <input aria-label="Test" list="lab-tests" placeholder="Test" value={l.name} onChange={(e) => change(i, { name: e.target.value })} className={field} />
                        <input aria-label="Price" type="number" min="1" placeholder="Price" value={l.price} onChange={(e) => change(i, { price: e.target.value })} className={`${field} max-w-28`} />
                        <button aria-label="Remove test" onClick={() => setLines((all) => (all.length > 1 ? all.filter((_, n) => n !== i) : [{ name: '', price: '' }]))} className="px-2 text-gray-400"><X className="w-4 h-4" /></button>
                    </div>
                ))}
                <button onClick={() => setLines((all) => [...all, { name: '', price: '' }])} className="ha-btn ha-btn-quiet"><Plus className="w-4 h-4" />Add test</button>
                <div className="flex gap-2">
                    <input aria-label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />
                    <select aria-label="Time" value={time} onChange={(e) => setTime(e.target.value)} className={field}>{[...new Set([time, ...TIMES])].map((t) => <option key={t}>{t}</option>)}</select>
                </div>
                <label className="flex items-center gap-2"><input type="checkbox" checked={home} onChange={(e) => setHome(e.target.checked)} />Collect the sample from home</label>
                <p className="text-gray-600">Tests ₹{sum}{visit ? `, home visit ₹${visit}` : ''}, platform fee ₹30, tax ₹{tax}. <b>Total ₹{sum + visit + 30 + tax}</b></p>
                <div className="flex gap-3 pt-2">
                    <Btn busy={busy} disabled={!sum} onClick={confirm}>Confirm booking</Btn>
                    <Btn kind="danger" disabled={busy} onClick={reject}>Cancel request</Btn>
                </div>
            </div>
        </section>
    );
}

Prescriptions.getLayout = (page: ReactElement) => <LabLayout >{page}</LabLayout>;
export default Prescriptions;
