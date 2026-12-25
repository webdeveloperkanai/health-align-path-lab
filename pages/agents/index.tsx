import { useState, type ReactElement } from 'react';
import { useRouter } from 'next/router';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, Confirm, DataTable, FormModal, PageHead, rupees, useRows, type FormField } from '@/components/kit';
import { add, change, list, remove, type Row } from '@/lib/lab';

const FIELDS: FormField[] = [
    { name: 'name', label: 'Full name', required: true },
    { name: 'phone', label: 'Mobile number', type: 'tel', required: true },
    { name: 'commission_percentage', label: 'Commission (%)', type: 'number', min: '0', step: '0.1', required: true, value: 20, hint: 'Counted on the tests, before tax' },
    { name: 'address', label: 'Address' },
    { name: 'photo_url', label: 'Photo', type: 'file' },
];

const Agents: NextPageWithLayout = () => {
    const router = useRouter();
    const { rows, error, reload } = useRows(() => list('lab_agents', 'ORDER BY name'));
    const [edit, setEdit] = useState<Row | null>(null), [gone, setGone] = useState<Row | null>(null);
    const save = async (v: Row) => {
        const phone = String(v.phone).replace(/\D/g, '').slice(-10);
        if (phone.length !== 10) throw new Error('Enter a 10-digit mobile number.');
        if (Number(v.commission_percentage) > 100) throw new Error('The commission cannot be more than 100%.');
        await (edit?.id ? change('lab_agents', edit.id, { ...v, phone }) : add('lab_agents', { ...v, phone, wallet_balance: 0, status: 'active' }));
        await reload();
    };
    return (
        <>
            <PageHead title="Agents" about="People who bring patients to you for a commission."><Btn kind="plain" onClick={() => router.push('/agents/payouts/history')}>Agent payouts</Btn><Btn onClick={() => setEdit({})}>Add agent</Btn></PageHead>
            <DataTable name="agents" rows={rows} error={error} onRetry={reload} empty={{ title: 'No agents yet', body: 'Add an agent, then choose them when you make a new request.' }}
                columns={[
                    { key: 'name', label: 'Agent', render: (r) => <span className="flex items-center gap-3">{r.photo_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.photo_url} alt="" className="h-9 w-9 rounded-full object-cover" /> : <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 font-semibold text-brand-700">{String(r.name || '?')[0]}</span>}<span className="font-semibold">{r.name}</span></span> },
                    { key: 'phone', label: 'Mobile number' }, { key: 'address', label: 'Address' },
                    { key: 'commission_percentage', label: 'Commission', right: true, value: (r) => Number(r.commission_percentage) || 0, render: (r) => `${Number(r.commission_percentage) || 0}%` },
                    { key: 'wallet_balance', label: 'You owe', right: true, value: (r) => Number(r.wallet_balance) || 0, render: (r) => <span className="font-semibold">{rupees(r.wallet_balance)}</span> },
                ]}
                actions={(r) => <><Btn kind="quiet" onClick={() => setEdit(r)}>Edit</Btn><Btn kind="quiet" onClick={() => setGone(r)}>Remove</Btn></>} />
            {edit && <FormModal title={edit.id ? 'Edit agent' : 'Add agent'} fields={FIELDS} values={edit} onSave={save} onClose={() => setEdit(null)} />}
            {gone && <Confirm title={`Remove ${gone.name}?`} action="Remove agent" onYes={async () => { await remove('lab_agents', gone.id); await reload(); }} onClose={() => setGone(null)}>{Number(gone.wallet_balance) > 0 ? `You still owe them ${rupees(gone.wallet_balance)}. ` : ''}Old bills stay as they are. This cannot be undone.</Confirm>}
        </>
    );
};
Agents.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Agents;
