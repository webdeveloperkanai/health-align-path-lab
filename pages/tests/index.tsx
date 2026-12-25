import { useState, type ReactElement } from 'react';
import { useRouter } from 'next/router';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, Confirm, DataTable, FormModal, PageHead, rupees, useRows, type FormField } from '@/components/kit';
import { add, change, list, remove, type Row } from '@/lib/lab';

const Tests: NextPageWithLayout = () => {
    const router = useRouter();
    const { rows, error, reload } = useRows(() => list('lab_tests', 'ORDER BY name'));
    const [edit, setEdit] = useState<Row | null>(null), [gone, setGone] = useState<Row | null>(null);
    const groups = [...new Set((rows ?? []).map((r) => r.category).filter(Boolean))].sort() as string[];
    const fields: FormField[] = [
        { name: 'name', label: 'Test name', required: true, wide: true },
        { name: 'price', label: 'Price (₹)', type: 'number', min: '1', step: '0.01', required: true },
        { name: 'discount_price', label: 'Offer price (₹)', type: 'number', min: '0', step: '0.01', hint: 'Patients in the app see this instead' },
        { name: 'category', label: 'Category', type: 'select', options: [...new Set([...groups, 'Pathology', 'Blood', 'Urine', 'Radiology', 'Cardiology'])], required: true },
        { name: 'turnaround_time', label: 'Report ready in', hint: 'For example 24 hours' },
        { name: 'unit', label: 'Unit', hint: 'For example mg/dL' }, { name: 'normal_value', label: 'Normal range', hint: 'Filled in when you enter results' },
        { name: 'preparation', label: 'Preparation', wide: true, hint: 'For example 8 hours without food' }, { name: 'description', label: 'Description', type: 'textarea' },
    ];
    const save = async (v: Row) => {
        if (Number(v.discount_price) >= Number(v.price)) throw new Error('The offer price must be lower than the price.');
        await (edit?.id ? change('lab_tests', edit.id, v) : add('lab_tests', { ...v, status: 'active' }));
        await reload();
    };
    return (
        <>
            <PageHead title="Test catalogue" about="The tests and prices you offer. Patients see them in the Health Align app."><Btn kind="plain" onClick={() => router.push('/tests/assign')}>Add from common tests</Btn><Btn onClick={() => setEdit({})}>Add test</Btn></PageHead>
            <DataTable name="tests" rows={rows} error={error} onRetry={reload} empty={{ title: 'No tests yet', body: 'Start with the list of common tests and set your own prices.', action: <Btn onClick={() => router.push('/tests/assign')}>Add from common tests</Btn> }}
                filters={groups.map((g) => ({ label: g, test: (r) => r.category === g }))}
                columns={[
                    { key: 'name', label: 'Test', render: (r) => <><p className="font-semibold">{r.name}</p>{r.preparation && <p className="text-muted">{r.preparation}</p>}</> }, { key: 'category', label: 'Category' }, { key: 'normal_value', label: 'Normal range', value: (r) => [r.normal_value, r.unit].filter(Boolean).join(' ') },
                    { key: 'turnaround_time', label: 'Report in' }, { key: 'price', label: 'Price', right: true, value: (r) => Number(r.price) || 0, render: (r) => (Number(r.discount_price) > 0 ? <><s className="text-muted">{rupees(r.price)}</s> {rupees(r.discount_price)}</> : rupees(r.price)) },
                ]}
                actions={(r) => <><Btn kind="quiet" onClick={() => setEdit(r)}>Edit</Btn><Btn kind="quiet" onClick={() => setGone(r)}>Delete</Btn></>} />
            {edit && <FormModal wide title={edit.id ? 'Edit test' : 'Add test'} fields={fields} values={edit} onSave={save} onClose={() => setEdit(null)} />}
            {gone && <Confirm title={`Delete ${gone.name}?`} action="Delete test" onYes={async () => { await remove('lab_tests', gone.id); await reload(); }} onClose={() => setGone(null)}>Patients can no longer book it. Old requests stay as they are.</Confirm>}
        </>
    );
};
Tests.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Tests;
