import { useState, type ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { Btn, DataTable, FormModal, PageHead, rupees, useRows } from '@/components/kit';
import { add, at, change, list, money, when, type Row } from '@/lib/lab';

const Payouts: NextPageWithLayout = () => {
    const agents = useRows(() => list('lab_agents', 'ORDER BY name'));
    const paid = useRows(() => list('lab_transactions', "type = 'payout' ORDER BY id DESC"));
    const [pay, setPay] = useState<Row | null>(null);
    const nameOf = (r: Row) => agents.rows?.find((a) => String(a.id) === String(r.agent_id))?.name ?? 'Removed agent';

    const save = async (v: Row) => {
        const agent = (await list('lab_agents', `id = ${Number(pay!.id)}`))[0], amount = money(v.amount), owed = money(agent?.wallet_balance);
        if (!(amount > 0)) throw new Error('Enter the amount you paid.');
        if (amount > owed) throw new Error(`You owe ${agent.name} ${rupees(owed)}. Enter that or less.`);
        await change('lab_agents', agent.id, { wallet_balance: money(owed - amount) });
        try { await add('lab_transactions', { agent_id: agent.id, total_amount: amount, net_amount: -amount, payment_mode: v.payment_mode, type: 'payout', status: 'completed', created_at: new Date().toISOString() }); }
        catch (e) { await change('lab_agents', agent.id, { wallet_balance: owed }); throw e; }
        await Promise.all([agents.reload(), paid.reload()]);
    };
    return (
        <>
            <PageHead title="Agent payouts" about="Pay your agent first, then record it here so the amount you owe goes down." />
            <h2 className="mb-3 font-semibold">Amounts you owe</h2>
            <DataTable name="agent-balances" rows={agents.rows && agents.rows.filter((a) => Number(a.wallet_balance) > 0)} error={agents.error} onRetry={agents.reload} empty={{ title: 'You owe nothing to agents', body: 'Commission is added when a request is made with an agent who is paid later.' }}
                columns={[{ key: 'name', label: 'Agent', render: (r) => <span className="font-semibold">{r.name}</span> }, { key: 'phone', label: 'Mobile number' }, { key: 'wallet_balance', label: 'You owe', right: true, value: (r) => Number(r.wallet_balance), render: (r) => rupees(r.wallet_balance) }]}
                actions={(r) => <Btn onClick={() => setPay(r)}>Record payment</Btn>} />
            <h2 className="mb-3 mt-8 font-semibold">Payments made</h2>
            <DataTable name="agent-payouts" rows={paid.rows} error={paid.error} onRetry={paid.reload} empty={{ title: 'No payments recorded yet' }}
                columns={[{ key: 'created_at', label: 'Date', value: (r) => at(r).toISOString(), render: (r) => when(at(r)) }, { key: 'agent', label: 'Agent', value: nameOf }, { key: 'payment_mode', label: 'Paid by' }, { key: 'total_amount', label: 'Amount', right: true, value: (r) => Number(r.total_amount), render: (r) => rupees(r.total_amount) }]} />
            {pay && <FormModal title={`Payment to ${pay.name}`} save="Record payment" onSave={save} onClose={() => setPay(null)} fields={[
                { name: 'amount', label: 'Amount paid (₹)', type: 'number', min: '1', step: '0.01', required: true, value: money(pay.wallet_balance) },
                { name: 'payment_mode', label: 'Paid by', type: 'select', options: ['Cash', 'UPI', 'Bank transfer'], required: true },
            ]} />}
        </>
    );
};
Payouts.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Payouts;
