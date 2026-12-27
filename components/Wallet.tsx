'use client';
import { useState, type ReactNode } from 'react';
import { Btn, DataTable, Figures, FormModal, Notice, Panel, Tag, rupees, useRows, type Column, type Row, type Tone } from '@/components/kit';
import { haApi } from '@/lib/haClient';

export interface WalletData {
    name: string; owner_type: string; owner_id: string; balance: number; status: string; bank: { holder: string; bank: string; account: string; ifsc: string };
    /** Doctors only: fees that are shown but cannot be used before the visit is done. */ locked?: number; holds?: Row[];
    entries: Row[]; payouts: { id: number; amount: number; status: string; requested_at: string; reference: string }[];
}
/** Times are stored in UTC without saying so. */
const time = (v: unknown) => { const t = String(v ?? ''), d = new Date(/Z|[+-]\d\d:?\d\d$/.test(t) ? t : `${t.slice(0, 19).replace(' ', 'T')}Z`); return Number.isNaN(d.getTime()) ? t : d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }); };
const PAYOUT: Record<string, [string, Tone]> = { pending: ['Waiting', 'wait'], completed: ['Sent', 'good'], rejected: ['Not sent', 'danger'], failed: ['Not sent', 'danger'], draft: ['Not sent', 'danger'] };
const payout = (s: unknown) => PAYOUT[String(s)] ?? ['Waiting', 'wait'] as [string, Tone];
const ENTRIES: Column[] = [
    { key: 'at', label: 'Time', value: (r) => String(r.at ?? ''), render: (r) => <span className="whitespace-nowrap">{time(r.at)}</span> },
    { key: 'text', label: 'What for', render: (r) => <span className="font-semibold">{r.text}</span> },
    { key: 'amount', label: 'Amount', right: true, value: (r) => (r.type === 'debit' ? -1 : 1) * r.amount, render: (r) => <span className={`whitespace-nowrap font-semibold ${r.type === 'debit' ? '' : 'text-green-700'}`}>{r.type === 'debit' ? '−' : '+'} {rupees(r.amount)}</span> },
    { key: 'after', label: 'Balance after', right: true, value: (r) => r.after, render: (r) => rupees(r.after) },
];
const PAYOUTS: Column[] = [
    { key: 'requested_at', label: 'Asked on', value: (r) => String(r.requested_at ?? ''), render: (r) => time(r.requested_at) },
    { key: 'amount', label: 'Amount', right: true, value: (r) => r.amount, render: (r) => rupees(r.amount) },
    { key: 'reference', label: 'Transfer number or reason' },
    { key: 'status', label: 'Status', value: (r) => payout(r.status)[0], render: (r) => <Tag tone={payout(r.status)[1]}>{payout(r.status)[0]}</Tag> },
];
const HOLD: Record<string, [string, Tone]> = { locked: ['Locked', 'wait'], released: ['In your balance', 'good'], returned: ['Back to the patient', 'plain'] };
const HOLDS: Column[] = [
    { key: 'at', label: 'Since', value: (r) => String(r.at ?? ''), render: (r) => <span className="whitespace-nowrap">{time(r.at)}</span> },
    { key: 'text', label: 'Visit', render: (r) => <span className="font-semibold">{r.text}</span> },
    { key: 'amount', label: 'Fee', right: true, value: (r) => r.amount, render: (r) => rupees(r.amount) },
    { key: 'state', label: 'Money', value: (r) => (HOLD[r.state] ?? HOLD.locked)[0], render: (r) => <Tag tone={(HOLD[r.state] ?? HOLD.locked)[1]}>{(HOLD[r.state] ?? HOLD.locked)[0]}</Tag> },
];
const FILTERS = [{ label: 'Money in', test: (r: Row) => r.type !== 'debit' }, { label: 'Money out', test: (r: Row) => r.type === 'debit' }];

/** Balance, bank account, payouts and every change, for the owner and for the admin. */
export function WalletBody({ w, bankAction, payoutActions }: { w: WalletData; bankAction?: ReactNode; payoutActions?: (row: Row) => ReactNode }) {
    const sum = (s: string) => w.payouts.filter((p) => p.status === s).reduce((n, p) => n + p.amount, 0), b = w.bank;
    return (
        <div className="space-y-6">
            <Figures items={[{ label: w.owner_type === 'doctor' ? 'Can be sent to the bank' : 'Balance', value: rupees(w.balance), hint: w.status === 'stopped' ? 'Stopped: no money can go out' : undefined }, ...(w.owner_type === 'doctor' ? [{ label: 'Locked', value: rupees(w.locked ?? 0), hint: 'Until the visit is done' }] : []), { label: 'Payouts waiting', value: rupees(sum('pending')) }, { label: 'Sent to the bank', value: rupees(sum('completed')) }]} />
            <Panel title="Bank account" action={bankAction}><p className="px-5 py-4">{b.account ? <><strong>{b.bank}</strong>, account ending {b.account.slice(-4)}, {b.holder}</> : <span className="text-muted">No bank account yet.</span>}</p></Panel>
            {w.owner_type === 'doctor' && <section><h2 className="mb-1 text-lg font-semibold">Locked fees</h2><p className="mb-3 text-sm text-muted">A fee that was paid online shows here 24 hours after the payment. It moves to the balance when the visit is done. If the visit is cancelled, it goes back to the patient. If the patient did not come, Health Align looks at the booking and decides.</p><DataTable name="wallet-holds" columns={HOLDS} rows={w.holds ?? []} filters={[{ label: 'Locked', test: (r) => r.state === 'locked' }, { label: 'Back to the patient', test: (r) => r.state === 'returned' }]} empty={{ title: 'No locked fees' }} /></section>}
            <section><h2 className="mb-3 text-lg font-semibold">Money in and out</h2><DataTable name="wallet" columns={ENTRIES} rows={w.entries} filters={FILTERS} empty={{ title: 'No money in or out yet' }} /></section>
            <section><h2 className="mb-3 text-lg font-semibold">Payouts to the bank</h2><DataTable name="wallet-payouts" columns={PAYOUTS} rows={w.payouts} actions={payoutActions} empty={{ title: 'No payouts yet' }} /></section>
        </div>
    );
}

/** The wallet page of the signed-in person. `cash` is the separate list of money paid at the chamber. */
export default function MyWallet({ cash }: { cash?: ReactNode }) {
    const { rows, error, reload } = useRows(async () => { const r = await haApi<WalletData[]>('wallet/mine'); if (r.err) throw new Error(r.msg || 'The wallet could not be loaded.'); return r.data ?? []; });
    const [at, setAt] = useState(0), [form, setForm] = useState<'' | 'bank' | 'ask'>(''), [note, setNote] = useState(''), [atChamber, setAtChamber] = useState(false);
    if (error) return <Panel><Notice error title={error} action={<Btn kind="plain" onClick={reload}>Try again</Btn>} /></Panel>;
    if (!rows) return <p role="status" className="text-muted">Loading…</p>;
    const w = (rows[at] ?? rows[0]) as WalletData | undefined;
    if (!w) return <Panel><Notice title="There is no wallet for this account" /></Panel>;
    const send = async (path: string, body: object, done: string) => { const r = await haApi(path, { owner_type: w.owner_type, owner_id: w.owner_id, ...body }); if (r.err) throw new Error(r.msg || 'Not saved. Please try again.'); setNote(done); await reload(); };
    const tabs = (cash || rows.length > 1) && <>{rows.map((x, i) => <Btn key={`${x.owner_type}${x.owner_id}`} kind={x === w && !atChamber ? 'primary' : 'plain'} aria-pressed={x === w && !atChamber} onClick={() => { setAt(i); setAtChamber(false); }}>{x.name}</Btn>)}{cash && <Btn kind={atChamber ? 'primary' : 'plain'} aria-pressed={atChamber} onClick={() => setAtChamber(true)}>Paid at the chamber</Btn>}</>;
    if (atChamber) return <><div className="mb-4 flex flex-wrap items-center gap-2">{tabs}</div>{cash}</>;
    const can = w.balance >= 1 && w.status === 'active';
    return (
        <>
            {note && <p role="status" className="mb-4 rounded-lg bg-green-100 px-4 py-3 text-sm text-green-700">{note}</p>}
            {w.status === 'stopped' && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">This wallet is stopped, so no money can go out. Please call us.</p>}
            <div className="mb-4 flex flex-wrap items-center gap-2">
                {tabs}
                <Btn className="ml-auto" disabled={!can} onClick={() => setForm(w.bank.account ? 'ask' : 'bank')}>Send to my bank</Btn>
            </div>
            <WalletBody key={at} w={w} bankAction={<Btn kind="quiet" onClick={() => setForm('bank')}>{w.bank.account ? 'Change' : 'Add'}</Btn>} />
            {form === 'bank' && <FormModal title="Bank account" values={w.bank} onClose={() => setForm('')} onSave={(v) => send('wallet/bank', v, 'The bank account is saved.')}
                fields={[{ name: 'holder', label: 'Name on the account', required: true }, { name: 'bank', label: 'Bank', required: true }, { name: 'account', label: 'Account number', required: true }, { name: 'ifsc', label: 'IFSC code', required: true, hint: '11 characters, for example SBIN0001234' }]} />}
            {form === 'ask' && <FormModal title="Send to my bank" save="Ask for payout" values={{ amount: w.balance }} onClose={() => setForm('')} onSave={(v) => send('wallet/payout', { amount: Number(v.amount) }, 'We have your request. You see it under payouts until the money is sent.')}
                fields={[{ name: 'amount', label: 'Amount in rupees', type: 'number', min: '1', step: '0.01', required: true, wide: true, hint: `Up to ${rupees(w.balance)}, to the account ending ${w.bank.account.slice(-4)}` }]} />}
        </>
    );
}
