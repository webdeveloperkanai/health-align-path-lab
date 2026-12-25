import { useMemo, useState, type ReactElement } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, DataTable, PageHead, useRows } from '@/components/kit';
import { add, list, type Row } from '@/lib/lab';

const CommonTests: NextPageWithLayout = () => {
    const router = useRouter();
    const { rows, error, reload } = useRows(async () => {
        const have = new Set((await list('lab_tests')).map((t) => String(t.name).trim().toLowerCase()));
        return (await list('master_tests', 'ORDER BY name')).filter((t) => !have.has(String(t.name).trim().toLowerCase()));
    });
    const [picked, setPicked] = useState<Record<string, string>>({});
    const [saved, setSaved] = useState(-1);
    const groups = useMemo(() => [...new Set((rows ?? []).map((r) => r.category).filter(Boolean))].sort() as string[], [rows]);
    const ids = Object.keys(picked);
    const pick = (r: Row) => setPicked((all) => { const next = { ...all }; if (r.id in next) delete next[r.id]; else next[r.id] = String(r.price ?? ''); return next; });

    const save = async () => {
        const chosen = (rows ?? []).filter((r) => r.id in picked), bad = chosen.find((r) => !(Number(picked[r.id]) > 0));
        if (bad) return toast.error(`Enter a price for ${bad.name}.`);
        let done = 0;
        setSaved(0);
        try {
            for (const r of chosen) { await add('lab_tests', { name: r.name, price: Number(picked[r.id]), category: r.category, unit: r.unit ?? '', normal_value: r.normal_value ?? '', turnaround_time: r.turnaround_time || '24 hours', description: r.description ?? '', status: 'active' }); setSaved(++done); }
            toast.success(`${done} ${done === 1 ? 'test' : 'tests'} added.`);
            await router.push('/tests');
        } catch (e) { toast.error(`${done} of ${chosen.length} added. ${(e as Error).message}`); setSaved(-1); setPicked({}); await reload(); }
    };
    return (
        <>
            <PageHead title="Common tests" about="Tick the tests you do and set your own price. Tests you already have are not listed.">
                <Btn kind="plain" onClick={() => router.push('/tests')}>Back to catalogue</Btn>
                <Btn disabled={!ids.length || saved >= 0} onClick={save}>{saved >= 0 ? `Adding ${saved} of ${ids.length}` : ids.length ? `Add ${ids.length} ${ids.length === 1 ? 'test' : 'tests'}` : 'Add tests'}</Btn>
            </PageHead>
            <DataTable name="common-tests" rows={rows} error={error} onRetry={reload} empty={{ title: 'You already have all common tests' }} filters={groups.map((g) => ({ label: g, test: (r) => r.category === g }))}
                columns={[
                    { key: 'name', label: 'Test', render: (r) => <label className="flex cursor-pointer items-center gap-3 font-semibold"><input type="checkbox" checked={r.id in picked} onChange={() => pick(r)} className="h-4 w-4 accent-brand-500" />{r.name}</label> },
                    { key: 'category', label: 'Category' }, { key: 'normal_value', label: 'Normal range', value: (r) => [r.normal_value, r.unit].filter(Boolean).join(' ') },
                    { key: 'price', label: 'Your price (₹)', right: true, value: (r) => Number(r.price) || 0, render: (r) => <input type="number" min="1" aria-label={`Price of ${r.name}`} value={picked[r.id] ?? r.price ?? ''} onChange={(e) => setPicked((all) => ({ ...all, [r.id]: e.target.value }))} className="ha-input !w-28 text-right" /> },
                ]} />
        </>
    );
};
CommonTests.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default CommonTests;
