import { useState, type ReactElement } from 'react';
import { toast } from 'react-toastify';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import Report, { COLOURS, colourKey } from '@/components/Report';
import VoicePanel from '@/components/VoicePanel';
import { Btn, Field, Notice, PageHead, Panel, useRows } from '@/components/kit';
import { change, isOn, labId, myLab, type Bill, type Row } from '@/lib/lab';

const SAMPLE = { id: 'x', items: [{ id: 'a', test_name: 'Complete blood count' }], patient_name: 'Example patient', patient_age: '34', patient_gender: 'Female', invoice_id: 'EXAMPLE', status: 'completed', tests: '', total: 0, at: new Date(), fromApp: false, paid: true } as Bill;
const RESULT = { tests: { a: [{ name: 'Haemoglobin', result: '11.2', unit: 'g/dL', range: '12 - 15' }, { name: 'Platelets', result: '250', unit: '10^3/µL', range: '150 - 410' }] }, observations: '', conclusion: '' };

const Settings: NextPageWithLayout = () => {
    const { rows, error, reload } = useRows(async () => [await myLab()]);
    if (error) return <Notice error title={error} action={<Btn kind="plain" onClick={reload}>Try again</Btn>} />;
    return rows ? <><Form lab={rows[0]} /><VoicePanel className="mt-5" /></> : <Notice title="Loading…" />;
};

function Form({ lab }: { lab: Row }) {
    const [v, setV] = useState<Row>({ ...lab, tax_enabled: isOn(lab.tax_enabled), tax_name: lab.tax_name || 'GST', report_format: colourKey(lab.report_format) });
    const [busy, setBusy] = useState(false);
    const box = (name: string, label: string, hint?: string, wide?: boolean) => <Field label={label} hint={hint} wide={wide}><input value={v[name] ?? ''} onChange={(e) => setV({ ...v, [name]: e.target.value })} className="ha-input" /></Field>;
    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        const rate = Number(v.tax_percentage) || 0;
        if (!String(v.name ?? '').trim()) return toast.error('Enter the laboratory name.');
        if (v.tax_enabled && !(rate > 0 && rate <= 100)) return toast.error('Enter a tax rate between 0 and 100.');
        setBusy(true);
        const pick = Object.fromEntries(['name', 'address', 'city', 'pincode', 'timing', 'description', 'pathologist_name', 'pathologist_desig', 'pathologist_reg', 'report_format', 'tax_name'].map((k) => [k, v[k] ?? '']));
        try { await change('labs', labId(), { ...pick, tax_enabled: v.tax_enabled ? 1 : 0, tax_percentage: rate }); toast.success('Settings saved.'); } catch (x) { toast.error((x as Error).message); }
        setBusy(false);
    };
    return (
        <form onSubmit={save}>
            <PageHead title="Settings" about="Patients see the laboratory details in the app."><Btn type="submit" busy={busy}>Save settings</Btn></PageHead>
            <div className="space-y-5">
                <Panel title="Laboratory"><div className="grid gap-4 p-5 sm:grid-cols-2">
                    {box('name', 'Laboratory name')}<Field label="Phone" hint="Contact Health Align support to change it"><input value={v.phone ?? ''} readOnly className="ha-input bg-gray-50" /></Field>
                    {box('address', 'Address', undefined, true)}{box('city', 'City')}{box('pincode', 'PIN code')}{box('timing', 'Opening hours', 'For example 7 am to 8 pm, closed on Sunday', true)}
                    <Field label="About" wide><textarea rows={3} value={v.description ?? ''} onChange={(e) => setV({ ...v, description: e.target.value })} className="ha-input" /></Field>
                </div></Panel>
                <Panel title="Bills"><div className="grid gap-4 p-5 sm:grid-cols-2">
                    <label className="flex items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" checked={v.tax_enabled} onChange={(e) => setV({ ...v, tax_enabled: e.target.checked })} className="h-4 w-4 accent-brand-500" />Add tax to counter bills</label>
                    {v.tax_enabled && <>{box('tax_name', 'Tax name')}{box('tax_percentage', 'Rate (%)')}</>}
                </div></Panel>
                <Panel title="Reports"><div className="grid gap-4 p-5 sm:grid-cols-3">
                    {box('pathologist_name', 'Pathologist')}{box('pathologist_desig', 'Qualification or title')}{box('pathologist_reg', 'Registration number')}
                    <fieldset className="sm:col-span-3"><legend className="mb-2 text-sm font-semibold">Report colour</legend><div className="flex flex-wrap gap-2">
                        {Object.entries(COLOURS).map(([k, c]) => <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${v.report_format === k ? 'border-brand-500 bg-brand-50 font-semibold' : 'border-line'}`}><input type="radio" name="colour" checked={v.report_format === k} onChange={() => setV({ ...v, report_format: k })} className="sr-only" /><span className="h-4 w-4 rounded" style={{ background: c.hex }} />{c.name}</label>)}
                    </div></fieldset>
                </div>
                <div className="overflow-x-auto border-t border-line bg-gray-50 p-5"><div className="mx-auto w-[186mm] bg-white p-6"><Report lab={v} bill={SAMPLE} results={RESULT} /></div></div></Panel>
            </div>
        </form>
    );
}
Settings.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Settings;
