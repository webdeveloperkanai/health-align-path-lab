import { useEffect, useRef, useState, type ReactElement } from 'react';
import { useRouter } from 'next/router';
import { Plus, X } from 'lucide-react';
import { toast } from 'react-toastify';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import Report, { readResults, type Results } from '@/components/Report';
import { Btn, Field, Notice, PageHead, Panel, Tag, useRows } from '@/components/kit';
import { change, flag, list, myLab, visitOf, type Bill, type Param, type Row } from '@/lib/lab';

const EnterResults: NextPageWithLayout = () => {
    const router = useRouter();
    return router.isReady ? <Load key={String(router.query.id)} id={String(router.query.id)} /> : null;
};
const UNITS = ['g/dL', 'mg/dL', 'mmol/L', 'µmol/L', 'U/L', 'IU/L', '%', 'cells/µL', '10^6/µL', '10^3/µL', 'pg', 'fL', 'ratio'];
const same = (a: unknown, b: unknown) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

function Load({ id }: { id: string }) {
    const { rows, error, reload } = useRows(async () => {
        const [bill, lab, mine, common] = await Promise.all([visitOf(id), myLab(), list('lab_tests', 'ORDER BY name'), list('master_tests', 'ORDER BY name').catch(() => [])]);
        return [{ bill: { ...bill, items: bill.items.filter((i) => ['sample_collected', 'processing', 'pending', 'completed'].includes(i.status)) }, lab, known: [...mine, ...common] }];
    });
    if (error) return <Notice error title={error} action={<Btn kind="plain" onClick={reload}>Try again</Btn>} />;
    if (!rows) return <Notice title="Loading…" />;
    if (!rows[0].bill.items.length) return <Notice title="Collect the sample first">Results can be entered after the sample is marked as collected.</Notice>;
    return <Editor bill={rows[0].bill as Bill} lab={rows[0].lab} known={rows[0].known} />;
}

function Editor({ bill, lab, known }: { bill: Bill; lab: Row; known: Row[] }) {
    const router = useRouter(), dirty = useRef(false);
    const [busy, setBusy] = useState(false);
    const [r, setR] = useState<Results>(() => {
        const saved = readResults(bill.items);
        for (const i of bill.items) if (!saved.tests[i.id]?.length) {
            // An app booking holds several tests in one request.
            let names: string[] = [];
            try { names = JSON.parse(i.tests || '[]').map((t: Row) => t.name); } catch { /* the test name is used */ }
            saved.tests[i.id] = (names.length ? names : String(i.test_name ?? '').split(/,\s*/)).filter(Boolean).map((name) => { const k = known.find((t) => same(t.name, name)); return { name, result: '', unit: k?.unit ?? '', range: k?.normal_value ?? '' }; });
        }
        return saved;
    });
    useEffect(() => { const stop = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); }; window.addEventListener('beforeunload', stop); return () => window.removeEventListener('beforeunload', stop); }, []);

    const edit = (id: string, to: (p: Param[]) => Param[]) => { dirty.current = true; setR((all) => ({ ...all, tests: { ...all.tests, [id]: to(all.tests[id] ?? []) } })); };
    const set = (id: string, n: number, v: Partial<Param>) => edit(id, (p) => p.map((x, i) => {
        if (i !== n) return x;
        const k = v.name && known.find((t) => same(t.name, v.name));
        return { ...x, ...v, ...(k ? { unit: k.unit || x.unit, range: k.normal_value || x.range } : {}) };
    }));
    const save = async () => {
        if (bill.items.some((i) => !r.tests[i.id]?.length || r.tests[i.id].some((p) => !p.name.trim() || !p.result.trim()))) return toast.error('Fill in the name and result of every line, or remove the empty ones.');
        setBusy(true);
        try {
            const completed_at = new Date().toISOString();
            await Promise.all(bill.items.map((i) => change('lab_requests', i.id, { status: 'completed', completed_at, report_payload: JSON.stringify({ parameters: r.tests[i.id], observations: r.observations, conclusion: r.conclusion, theme: lab.report_format }) })));
            dirty.current = false;
            toast.success('Report saved.');
            await router.push(`/reports/${bill.items[0].id}`);
        } catch (e) { toast.error((e as Error).message); setBusy(false); }
    };

    return (
        <>
            <PageHead title={`Results of ${bill.patient_name}`} about={[bill.patient_age && `${bill.patient_age} years`, bill.patient_gender, bill.doctor_name && `referred by ${bill.doctor_name}`].filter(Boolean).join(', ')}>
                <Btn kind="plain" onClick={() => { if (!dirty.current || window.confirm('Leave without saving the results?')) router.back(); }}>Back</Btn><Btn busy={busy} onClick={save}>Save report</Btn>
            </PageHead>
            <datalist id="known-tests">{[...new Set(known.map((t) => t.name))].map((n) => <option key={n} value={n} />)}</datalist>
            <datalist id="units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
            <div className="space-y-5">
                {bill.items.map((i) => (
                    <Panel key={i.id} title={i.test_name} action={<Btn kind="plain" onClick={() => edit(i.id, (p) => [...p, { name: '', result: '', unit: '', range: '' }])}><Plus className="h-4 w-4" />Add line</Btn>}>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left text-sm">
                                <thead className="text-muted"><tr><th className="w-px whitespace-nowrap py-2 pl-4 font-semibold">SL no</th><th className="min-w-56 px-4 py-2 font-semibold">Measured</th><th className="w-36 px-2 font-semibold">Result</th><th className="w-20 px-2"><span className="sr-only">High or low</span></th><th className="w-32 px-2 font-semibold">Unit</th><th className="w-40 px-2 font-semibold">Normal range</th><th className="w-12"><span className="sr-only">Remove</span></th></tr></thead>
                                <tbody>
                                    {(r.tests[i.id] ?? []).map((p, n) => {
                                        const f = flag(p.result, p.range);
                                        return (
                                            <tr key={n}>
                                                <td className="pl-4 tabular-nums text-muted">{n + 1}</td>
                                                <td className="px-4 py-1.5"><input aria-label="Measured" list="known-tests" value={p.name} onChange={(e) => set(i.id, n, { name: e.target.value })} className="ha-input" /></td>
                                                <td className="px-2"><input aria-label={`Result of ${p.name || 'line'}`} value={p.result} onChange={(e) => set(i.id, n, { result: e.target.value })} className="ha-input font-semibold" /></td>
                                                <td className="px-2">{f && <Tag tone="danger">{f}</Tag>}</td>
                                                <td className="px-2"><input aria-label="Unit" list="units" value={p.unit} onChange={(e) => set(i.id, n, { unit: e.target.value })} className="ha-input" /></td>
                                                <td className="px-2"><input aria-label="Normal range" value={p.range} onChange={(e) => set(i.id, n, { range: e.target.value })} className="ha-input" /></td>
                                                <td className="pr-3"><button type="button" aria-label="Remove line" onClick={() => edit(i.id, (all) => all.filter((_, x) => x !== n))} className="rounded-lg p-2.5 text-muted hover:bg-gray-100"><X className="h-4 w-4" /></button></td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <div className="h-3" />
                    </Panel>
                ))}
                <Panel title="Remarks"><div className="grid gap-4 p-5 md:grid-cols-2">
                    <Field label="Observations (optional)"><textarea rows={3} value={r.observations} onChange={(e) => { dirty.current = true; setR({ ...r, observations: e.target.value }); }} className="ha-input" /></Field>
                    <Field label="Conclusion (optional)"><textarea rows={3} value={r.conclusion} onChange={(e) => { dirty.current = true; setR({ ...r, conclusion: e.target.value }); }} className="ha-input" /></Field>
                </div></Panel>
                <Panel title="How the report will look"><div className="overflow-x-auto bg-gray-50 p-5"><div className="mx-auto w-[186mm] bg-white p-5"><Report lab={lab} bill={bill} results={r} /></div></div></Panel>
            </div>
        </>
    );
}
EnterResults.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default EnterResults;
