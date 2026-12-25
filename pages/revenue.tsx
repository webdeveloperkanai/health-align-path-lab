import { useState, type ReactElement } from 'react';
import { toast } from 'react-toastify';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, DataTable, Figures, PageHead, Tag, rupees, useRows } from '@/components/kit';
import { billMoney, bills, dayKey, list, printBill, toPrint, when, type Bill, type Row } from '@/lib/lab';

const RANGES = { 'This month': 0, Today: 1, 'Last 30 days': 30, 'All time': -1 } as const;

const Transactions: NextPageWithLayout = () => {
    const [entries, setEntries] = useState<Row[]>([]);
    const [range, setRange] = useState<keyof typeof RANGES>('This month');
    const { rows, error, reload } = useRows(async () => {
        const [requests, money] = await Promise.all([list('lab_requests'), list('lab_transactions')]);
        setEntries(money);
        return bills(requests).filter((b) => !['cancelled', 'awaiting_call'].includes(b.status)).map((b) => ({ ...b, ...billMoney(b, money) }));
    });
    const n = RANGES[range], today = dayKey(new Date());
    const shown = rows && rows.filter((b) => (n === -1 ? true : n === 0 ? dayKey(b.at).startsWith(today.slice(0, 7)) : n === 1 ? dayKey(b.at) === today : Date.now() - b.at.getTime() < n * 864e5));
    const sum = (key: string, list: Row[] = shown ?? []) => list.reduce((s, b) => s + b[key], 0);
    return (
        <>
            <PageHead title="Transactions" about="Bills made at your counter and bookings from the app."><select aria-label="Period" value={range} onChange={(e) => setRange(e.target.value as keyof typeof RANGES)} className="ha-input !w-auto">{Object.keys(RANGES).map((r) => <option key={r}>{r}</option>)}</select></PageHead>
            <Figures items={[
                { label: 'Billed', value: rupees(sum('total')), hint: range }, { label: 'Not paid yet', value: rupees(sum('total', (shown ?? []).filter((b) => !b.paid))) },
                { label: 'Agent commission', value: rupees(sum('commission')) }, { label: 'Average bill', value: rupees(shown?.length ? Math.round(sum('total') / shown.length) : 0) },
            ]} />
            <DataTable name="transactions" rows={shown} error={error} onRetry={reload} empty={{ title: 'No bills in this period' }} filters={[{ label: 'Paid', test: (b) => b.paid }, { label: 'Not paid', test: (b) => !b.paid }, { label: 'From the app', test: (b) => b.fromApp }]}
                columns={[
                    { key: 'number', label: 'Bill', value: (b) => b.invoice_id || `R${b.items[0].id}` }, { key: 'patient_name', label: 'Patient', render: (b) => <><p className="font-semibold">{b.patient_name}</p><p className="text-muted">{b.patient_phone}</p></> }, { key: 'tests', label: 'Tests', render: (b) => <span className="line-clamp-2 min-w-36">{b.tests}</span> },
                    { key: 'at', label: 'Date', value: (b) => b.at.toISOString(), render: (b) => <span className="whitespace-nowrap">{when(b.at)}</span> }, { key: 'paid', label: 'Payment', value: (b) => (b.paid ? 'Paid' : 'Not paid'), render: (b) => <Tag>{b.paid ? 'Paid' : 'Not paid'}</Tag> },
                    { key: 'total', label: 'Total', right: true, render: (b) => <span className="font-semibold">{rupees(b.total)}</span> },
                ]}
                actions={(b) => <Btn kind="quiet" onClick={() => { const { total, ...rest } = b; void total; printBill(toPrint({ ...rest, total: b.items.reduce((s: number, i: Row) => s + (Number(i.total_amount) || 0), 0) } as Bill, entries)).catch((e) => toast.error(e.message)); }}>Print</Btn>} />
        </>
    );
};
Transactions.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Transactions;
