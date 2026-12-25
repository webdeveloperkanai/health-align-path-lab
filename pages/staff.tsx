import { useState, type ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, Confirm, DataTable, FormModal, PageHead, Tag, useRows, type FormField } from '@/components/kit';
import { add, change, list, me, remove, type Row } from '@/lib/lab';

const ROLES = ['technician', 'receptionist', 'admin'];
const FIELDS: FormField[] = [
    { name: 'name', label: 'Full name', required: true },
    { name: 'phone', label: 'Mobile number', type: 'tel', required: true, hint: 'They sign in with a code sent to this number' },
    { name: 'role', label: 'Role', type: 'select', options: ROLES, required: true },
];

const Staff: NextPageWithLayout = () => {
    const { rows, error, reload } = useRows(() => list('lab_staff', 'ORDER BY name'));
    const [edit, setEdit] = useState<Row | null>(null), [gone, setGone] = useState<Row | null>(null);
    const owner = typeof window !== 'undefined' && me().role === 'owner';
    const save = async (v: Row) => {
        const phone = String(v.phone).replace(/\D/g, '').slice(-10);
        if (phone.length !== 10) throw new Error('Enter a 10-digit mobile number.');
        if (rows?.some((r) => r.phone === phone && r.id !== edit?.id)) throw new Error('This number already belongs to a staff member.');
        await (edit?.id ? change('lab_staff', edit.id, { ...v, phone }) : add('lab_staff', { ...v, phone, status: 'active', created_at: new Date().toISOString() }));
        await reload();
    };
    return (
        <>
            <PageHead title="Staff" about={owner ? 'People who can sign in to this laboratory.' : 'Only the owner can add or remove staff.'}>{owner && <Btn onClick={() => setEdit({})}>Add staff</Btn>}</PageHead>
            <DataTable name="staff" rows={rows} error={error} onRetry={reload} empty={{ title: 'No staff yet' }}
                columns={[{ key: 'name', label: 'Name', render: (r) => <span className="font-semibold">{r.name}</span> }, { key: 'phone', label: 'Mobile number' }, { key: 'role', label: 'Role', render: (r) => <span className="capitalize">{r.role}</span> }, { key: 'status', label: 'Status', render: (r) => <Tag>{r.status || 'active'}</Tag> }]}
                actions={owner ? (r) => r.role !== 'owner' && <><Btn kind="quiet" onClick={() => setEdit(r)}>Edit</Btn><Btn kind="quiet" onClick={() => setGone(r)}>Remove</Btn></> : undefined} />
            {edit && <FormModal title={edit.id ? 'Edit staff' : 'Add staff'} fields={FIELDS} values={edit} onSave={save} onClose={() => setEdit(null)} />}
            {gone && <Confirm title={`Remove ${gone.name}?`} action="Remove" onYes={async () => { await remove('lab_staff', gone.id); await reload(); }} onClose={() => setGone(null)}>They can no longer sign in to this laboratory.</Confirm>}
        </>
    );
};
Staff.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Staff;
