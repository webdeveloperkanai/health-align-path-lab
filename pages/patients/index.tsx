import type { ReactElement } from 'react';
import { useRouter } from 'next/router';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, DataTable, PageHead, rupees, useRows } from '@/components/kit';
import { bills, list, when, type Row } from '@/lib/lab';

const Patients: NextPageWithLayout = () => {
    const router = useRouter();
    const { rows, error, reload } = useRows(async () => {
        const by = new Map<string, Row>();
        for (const b of bills(await list('lab_requests'))) {
            const p = by.get(b.patient_phone) ?? { id: b.patient_phone, name: b.patient_name, phone: b.patient_phone, about: [b.patient_age && `${b.patient_age} years`, b.patient_gender].filter(Boolean).join(', '), visits: 0, total: 0, last: b.at };
            by.set(b.patient_phone, { ...p, visits: p.visits + 1, total: p.total + (b.status === 'cancelled' ? 0 : b.total) });
        }
        return [...by.values()];
    });
    const open = (r: Row) => void router.push(`/patients/${encodeURIComponent(r.phone)}`);
    return (
        <>
            <PageHead title="Patients" about="Everyone who has had a test booked with you."><Btn onClick={() => router.push('/requests/new')}>New request</Btn></PageHead>
            <DataTable name="patients" rows={rows} error={error} onRetry={reload} onRow={open} empty={{ title: 'No patients yet', body: 'A patient is added with their first request.' }}
                columns={[
                    { key: 'name', label: 'Patient', render: (r) => <span className="font-semibold">{r.name}</span> }, { key: 'phone', label: 'Mobile number' }, { key: 'about', label: 'Age, sex' },
                    { key: 'visits', label: 'Visits', right: true }, { key: 'total', label: 'Tests total', right: true, render: (r) => rupees(r.total) }, { key: 'last', label: 'Last visit', value: (r) => r.last.toISOString(), render: (r) => when(r.last) },
                ]}
                actions={(r) => <Btn kind="quiet" onClick={() => open(r)}>Open</Btn>} />
        </>
    );
};
Patients.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Patients;
