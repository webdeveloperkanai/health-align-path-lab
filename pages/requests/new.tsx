import { useEffect, useRef, useState, type ReactElement } from 'react';
import { useRouter } from 'next/router';
import { Plus, X } from 'lucide-react';
import { toast } from 'react-toastify';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, DataTable, Field, Modal, Notice, PageHead, Panel, rupees, useRows, type Column } from '@/components/kit';
import { add, at, change, isOn, list, money, myLab, printBill, type Printed, type Row } from '@/lib/lab';

const EMPTY = { phone: '', name: '', age: '', gender: '', doctor: '' };
/** Unique within the laboratory: the date and the moment of the day. */
const billNumber = (d: Date) => `INV-${d.toLocaleDateString('en-CA').slice(2).replace(/-/g, '')}-${(d.getTime() % 864e5).toString(36).toUpperCase()}`;

const price = (t: Row) => money(Number(t.discount_price) > 0 ? t.discount_price : t.price);
/** The test a typed text means: the one with exactly this name, else the first whose name or category has every word. The price is left out, or "7" would find a test for ₹170. */
const named = (tests: Row[], typed: string) => {
    const text = typed.trim().toLowerCase(), words = text.split(/\s+/);
    return text ? tests.find((t) => String(t.name).trim().toLowerCase() === text) ?? tests.find((t) => words.every((w) => `${t.name} ${t.category ?? ''}`.toLowerCase().includes(w))) : undefined;
};
const TESTS: Column[] = [
    { key: 'name', label: 'Test', render: (t) => <span className="font-semibold">{t.name}</span> },
    { key: 'category', label: 'Category' },
    { key: 'turnaround_time', label: 'Report in' },
    { key: 'price', label: 'Price', right: true, value: price, render: (t) => rupees(price(t)) },
];

const NewRequest: NextPageWithLayout = () => {
    const router = useRouter(), phoneBox = useRef<HTMLInputElement>(null);
    const { rows, error, reload } = useRows(async () => {
        const [tests, agents, lab, doctors] = await Promise.all([list('lab_tests', 'ORDER BY name'), list('lab_agents', 'ORDER BY name'), myLab(), list('doctors', 'ORDER BY name').catch(() => [])]);
        return [{ tests: tests.filter((t) => t.status !== 'inactive'), agents, lab, doctors }];
    });
    const { tests, agents, lab, doctors } = (rows?.[0] ?? { tests: [], agents: [], lab: {}, doctors: [] }) as Record<string, any>;
    const [p, setP] = useState(EMPTY), [picked, setPicked] = useState<Row[]>([]);
    const [pay, setPay] = useState('Cash'), [agentId, setAgentId] = useState(''), [later, setLater] = useState(true);
    const [busy, setBusy] = useState(false), [found, setFound] = useState(''), [saved, setSaved] = useState<Printed | null>(null);

    useEffect(() => { const phone = String(router.query.phone ?? '').replace(/\D/g, '').slice(-10); if (phone) setP((x) => ({ ...x, phone })); }, [router.query.phone]);
    useEffect(() => {
        setFound('');
        if (p.phone.length !== 10) return;
        let live = true;
        list('lab_requests', `patient_phone = '${p.phone}' ORDER BY id DESC LIMIT 1`).then(([r]) => {
            if (!live || !r) return;
            setP((x) => ({ ...x, name: x.name || r.patient_name || '', age: x.age || r.patient_age || '', gender: x.gender || r.patient_gender || '' }));
            setFound(`Last visit ${at(r).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`);
        }).catch(() => undefined);
        return () => { live = false; };
    }, [p.phone]);

    const sum = money(picked.reduce((n, t) => n + price(t), 0)), rate = isOn(lab.tax_enabled) ? Number(lab.tax_percentage) || 0 : 0;
    const tax = money((sum * rate) / 100), total = money(sum + tax), agent = agents.find((a: Row) => String(a.id) === agentId), commission = agent ? money((sum * Number(agent.commission_percentage || 0)) / 100) : 0;

    const left: Row[] = tests.filter((t: Row) => !picked.some((x) => x.id === t.id));

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        if (p.phone.length !== 10) return toast.error('Enter a 10-digit mobile number.');
        if (!picked.length) return toast.error('Add at least one test.');
        setBusy(true);
        const now = new Date(), created_at = now.toISOString(), invoice_id = billNumber(now), doctor = p.doctor.trim() || 'Self';
        try {
            for (const t of picked) await add('lab_requests', { invoice_id, created_at, patient_name: p.name.trim(), patient_phone: p.phone, patient_age: p.age, patient_gender: p.gender, doctor_name: doctor, test_id: t.id, test_name: t.name, total_amount: price(t), status: 'pending_sample', chamber: t.chamber || 'Main', payment_method: pay, payment_status: 'paid', agent_id: agent?.id ?? null, payment_mode: agent ? (later ? 'postpaid' : 'prepaid') : null });
            await add('lab_transactions', { invoice_id, created_at, patient_name: p.name.trim(), agent_id: agent?.id ?? null, subtotal: sum, tax_amount: tax, total_amount: total, commission_amount: commission, net_amount: money(total - commission), payment_mode: agent ? (later ? 'postpaid' : 'prepaid') : 'none', type: 'credit', status: 'completed' });
            if (agent && later) { const [fresh] = await list('lab_agents', `id = ${Number(agent.id)}`); await change('lab_agents', agent.id, { wallet_balance: money(Number(fresh?.wallet_balance || 0) + commission) }); }
            setSaved({ number: invoice_id, at: now, name: p.name, phone: p.phone, age: p.age, gender: p.gender, doctor, payment: pay, lines: picked.map((t) => ({ name: t.name, price: price(t) })), tax, taxName: `${lab.tax_name || 'Tax'} ${rate}%`, total });
        } catch (x) { toast.error(`${(x as Error).message} Check All requests before saving again.`); }
        setBusy(false);
    };
    const again = () => { setSaved(null); setP(EMPTY); setPicked([]); setAgentId(''); setPay('Cash'); void router.replace('/requests/new'); phoneBox.current?.focus(); };

    if (error) return <Notice error title={error} action={<Btn kind="plain" onClick={reload}>Try again</Btn>} />;
    return (
        <form onSubmit={save}>
            <PageHead title="New request" about="Start with the mobile number. Details of earlier patients are filled in for you." />
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="space-y-5">
                    <Panel title="Patient"><div className="grid gap-4 p-5 sm:grid-cols-2">
                        <Field label="Mobile number" hint={found}><input ref={phoneBox} autoFocus required type="tel" inputMode="numeric" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} className="ha-input" /></Field>
                        <Field label="Full name"><input required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} className="ha-input" /></Field>
                        <Field label="Age"><input required type="number" min="0" max="120" value={p.age} onChange={(e) => setP({ ...p, age: e.target.value })} className="ha-input" /></Field>
                        <Field label="Sex"><select required value={p.gender} onChange={(e) => setP({ ...p, gender: e.target.value })} className="ha-input"><option value="">Choose</option><option>Male</option><option>Female</option><option>Other</option></select></Field>
                        <Field label="Referred by doctor (optional)" hint="Leave it empty if the patient came directly"><input list="doctors" value={p.doctor} onChange={(e) => setP({ ...p, doctor: e.target.value })} className="ha-input" /></Field>
                        <datalist id="doctors">{doctors.map((d: Row) => <option key={d.id} value={d.name}>{[d.specialization, d.city].filter(Boolean).join(', ')}</option>)}</datalist>
                        {agents.length > 0 && <Field label="Agent (optional)"><select value={agentId} onChange={(e) => setAgentId(e.target.value)} className="ha-input"><option value="">No agent</option>{agents.map((a: Row) => <option key={a.id} value={a.id}>{a.name}, {Number(a.commission_percentage) || 0}%</option>)}</select></Field>}
                        {agent && <fieldset className="text-sm sm:col-span-2"><legend className="mb-2 font-semibold">Commission of {rupees(commission)}</legend><div className="flex flex-wrap gap-x-6 gap-y-2">
                            <label className="flex items-center gap-2"><input type="radio" checked={later} onChange={() => setLater(true)} className="accent-brand-500" />Pay later, add to what you owe</label><label className="flex items-center gap-2"><input type="radio" checked={!later} onChange={() => setLater(false)} className="accent-brand-500" />Already given</label>
                        </div></fieldset>}
                    </div></Panel>
                    {/* Enter in the search adds the test with this name and selects the text, so the next test can be typed at once. */}
                    <section onKeyDown={(e) => { const box = e.target; if (e.key !== 'Enter' || !(box instanceof HTMLInputElement)) return; e.preventDefault(); const t = named(left, box.value); if (t) { setPicked((all) => [...all, t]); box.select(); } }}>
                        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="font-semibold">Tests</h2><p className="text-sm text-muted">Search a test, then press Enter to add it</p></div>
                        <DataTable name="tests" rows={rows && left} columns={TESTS} empty={tests.length ? { title: 'All tests are on the bill' } : { title: 'Your catalogue is empty', action: <Btn onClick={() => router.push('/tests/assign')}>Add tests</Btn> }}
                            actions={(t) => <Btn kind="plain" aria-label={`Add ${t.name}`} onClick={() => setPicked((all) => [...all, t])}><Plus className="h-4 w-4" />Add</Btn>} />
                    </section>
                </div>
                <Panel title="Bill" className="xl:sticky xl:top-20">
                    {!picked.length ? <Notice title="No tests yet">Add tests from the list.</Notice> : <ul className="divide-y divide-line">{picked.map((t, i) => <li key={t.id} className="flex items-center gap-2 py-2 pl-5 pr-2 text-sm"><span className="w-5 shrink-0 tabular-nums text-muted">{i + 1}</span><span className="flex-1 font-semibold">{t.name}</span><span className="tabular-nums">{rupees(price(t))}</span><button type="button" aria-label={`Remove ${t.name}`} onClick={() => setPicked(picked.filter((x) => x.id !== t.id))} className="rounded-lg p-2 text-muted hover:bg-gray-100"><X className="h-4 w-4" /></button></li>)}</ul>}
                    <div className="space-y-4 border-t border-line p-5 text-sm">
                        <fieldset><legend className="mb-2 font-semibold">Paid by</legend><div className="grid grid-cols-3 gap-2">{['Cash', 'Online', 'Card'].map((m) => <label key={m} className={`cursor-pointer rounded-lg border py-2 text-center ${pay === m ? 'border-brand-500 bg-brand-50 font-semibold text-brand-700' : 'border-line'}`}><input type="radio" name="pay" checked={pay === m} onChange={() => setPay(m)} className="sr-only" />{m}</label>)}</div></fieldset>
                        <dl className="space-y-1.5">{tax > 0 && <><div className="flex justify-between text-muted"><dt>Tests</dt><dd>{rupees(sum)}</dd></div><div className="flex justify-between text-muted"><dt>{lab.tax_name || 'Tax'} {rate}%</dt><dd>{rupees(tax)}</dd></div></>}<div className="flex items-baseline justify-between font-semibold"><dt>Total</dt><dd className="text-2xl tabular-nums">{rupees(total)}</dd></div></dl>
                        <Btn type="submit" busy={busy} disabled={!picked.length} className="w-full !min-h-12">Save request</Btn>
                    </div>
                </Panel>
            </div>
            {saved && <Modal title={`Request ${saved.number} saved`} onClose={again}>
                <p className="text-2xl font-semibold">{rupees(saved.total)}</p><p className="mt-1 text-sm text-muted">{saved.name}. The visit is now under Samples to collect.</p>
                <div className="mt-6 flex flex-wrap justify-end gap-2"><Btn kind="plain" onClick={() => router.push('/requests/pending')}>Samples to collect</Btn><Btn kind="plain" onClick={() => printBill(saved).catch((x) => toast.error(x.message))}>Print bill</Btn><Btn data-focus onClick={again}>Next patient</Btn></div>
            </Modal>}
        </form>
    );
};
NewRequest.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default NewRequest;
