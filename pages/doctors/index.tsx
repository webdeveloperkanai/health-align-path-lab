import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { DataTable, PageHead, rupees, useRows } from '@/components/kit';
import { bills, list, when, type Row } from '@/lib/lab';

const Doctors: NextPageWithLayout = () => {
    const { rows, error, reload } = useRows(async () => {
        const by = new Map<string, Row>();
        for (const b of bills(await list('lab_requests'))) {
            const name = String(b.doctor_name ?? '').trim();
            if (!name || /^self$/i.test(name) || ['cancelled', 'awaiting_call'].includes(b.status)) continue;
            const d = by.get(name.toLowerCase()) ?? { id: name, name, visits: 0, tests: 0, total: 0, last: b.at };
            by.set(name.toLowerCase(), { ...d, visits: d.visits + 1, tests: d.tests + b.items.length, total: d.total + b.total });
        }
        return [...by.values()].sort((a, b) => b.visits - a.visits);
    });
    return (
        <>
            <PageHead title="Referring doctors" about="Doctors named on your requests, and how many patients came through them." />
            <DataTable name="referring-doctors" rows={rows} error={error} onRetry={reload} empty={{ title: 'No referring doctors yet', body: 'Enter the doctor when you make a new request.' }}
                columns={[
                    { key: 'name', label: 'Doctor', render: (r) => <span className="font-semibold">{r.name}</span> }, { key: 'visits', label: 'Visits', right: true }, { key: 'tests', label: 'Tests', right: true },
                    { key: 'total', label: 'Tests total', right: true, render: (r) => rupees(r.total) }, { key: 'last', label: 'Last visit', value: (r) => r.last.toISOString(), render: (r) => when(r.last) },
                ]} />
        </>
    );
};
Doctors.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Doctors;
