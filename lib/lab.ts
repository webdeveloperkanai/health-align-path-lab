import { apiService } from './ApiService';
import { at, type Row } from '@/components/Report';

export { at, flag, type Param, type Row } from '@/components/Report';

export const me = (): Row => { try { return JSON.parse(localStorage.getItem('lab_user') || '{}'); } catch { return {}; } };
export const labId = () => me().lab_id;

const ok = <T,>(r: { err?: boolean; msg?: string; data?: T }): T => { if (r.err) throw new Error(r.msg || 'The request failed. Please try again.'); return r.data as T; };
/** The server only returns this laboratory's own rows. */
export const list = async (table: string, where = 'ORDER BY id DESC') => ok(await apiService.read<Row>(table, where)) ?? [];
export const add = async (table: string, data: Row) => ok(await apiService.create(table, { lab_id: labId(), ...data }));
export const change = async (table: string, id: unknown, data: Row) => ok(await apiService.update(table, `id = ${Number(id)}`, data));
export const remove = async (table: string, id: unknown) => ok(await apiService.delete(table, `id = ${Number(id)}`));
export const myLab = async (): Promise<Row> => ok(await apiService.read<Row>('labs', `id = ${Number(labId())}`))?.[0] ?? {};

export const when = (d: Date) => (d.getTime() ? d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Not recorded');
export const dayKey = (d: Date) => d.toLocaleDateString('en-CA');
export const isOn = (v: unknown) => v === true || /^(1|true)$/i.test(String(v));
export const money = (v: unknown) => Math.round((Number(v) || 0) * 100) / 100;

export const STATUS: Record<string, string> = { awaiting_call: 'New prescription', pending_sample: 'Sample to collect', pending: 'Processing', sample_collected: 'Sample collected', processing: 'Processing', completed: 'Completed', cancelled: 'Cancelled' };
const ORDER = ['awaiting_call', 'pending_sample', 'sample_collected', 'pending', 'processing', 'completed', 'cancelled'];

/** One visit of a patient: all tests that were booked together. */
export interface Bill extends Row { id: string; items: Row[]; status: string; tests: string; total: number; at: Date; fromApp: boolean; paid: boolean }
export function bills(requests: Row[]): Bill[] {
    const groups = new Map<string, Row[]>();
    for (const r of requests) {
        const key = r.invoice_id || (r.user_id ? `app-${r.id}` : `${r.patient_phone}-${dayKey(at(r))}`);
        groups.set(key, [...(groups.get(key) ?? []), r]);
    }
    return [...groups].map(([id, items]) => {
        const r = items[0], open = items.filter((i) => i.status !== 'cancelled');
        return {
            ...r, id, items, at: at(r), fromApp: !r.invoice_id && !!r.user_id, tests: items.map((i) => i.test_name).filter(Boolean).join(', '),
            // A visit is only as far as its slowest test.
            status: (open.length ? open : items).map((i) => String(i.status || 'pending')).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))[0],
            total: money(items.reduce((n, i) => n + (Number(i.total_amount) || 0), 0)),
            paid: !!r.invoice_id || /^paid$/i.test(r.payment_status ?? '') || isOn(r.is_paid),
        };
    }).sort((a, b) => b.at.getTime() - a.at.getTime());
}

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rs = (v: unknown) => `₹${money(v).toFixed(2)}`;
export interface Printed { number: string; at: Date; name: string; phone?: string; age?: string; gender?: string; doctor?: string; payment?: string; lines: { name: string; price: number }[]; tax: number; taxName?: string; total: number }
/** Opens a bill for printing or saving as PDF. Call it from a click so the browser lets the window open. */
export async function printBill(b: Printed): Promise<void> {
    const win = window.open('', '_blank', 'width=760,height=860');
    if (!win) throw new Error('The browser blocked the bill window. Allow pop-ups for this site and try again.');
    try {
        const lab = await myLab();
        const row = (a: string, v: unknown) => (v ? `<div><dt>${a}</dt><dd>${esc(v)}</dd></div>` : '');
        win.document.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Bill ${esc(b.number)}</title><style>
            @page{size:A5;margin:12mm}body{font:13px/1.5 system-ui,sans-serif;margin:0 auto;padding:20px;max-width:620px;color:#14233a}h1{font-size:20px;margin:0}header{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #0b6655;padding-bottom:12px}p{margin:2px 0}
            dl{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px;margin:16px 0}dl div{display:flex;gap:8px}dt{color:#55657b;min-width:80px}dd{margin:0;font-weight:600}
            table{width:100%;border-collapse:collapse}th,td{padding:7px 0;text-align:left;border-bottom:1px solid #d9e0e9}td:last-child,th:last-child{text-align:right}tfoot td{border:0;padding:4px 0}.t td{font-size:16px;font-weight:700}</style></head><body>
            <header><div><h1>${esc(lab.name)}</h1><p>${esc([lab.address, lab.city].filter(Boolean).join(', '))}</p>${lab.phone ? `<p>Phone ${esc(lab.phone)}</p>` : ''}</div><div style="text-align:right"><p><b>Bill ${esc(b.number)}</b></p><p>${esc(when(b.at))}</p></div></header>
            <dl>${row('Patient', b.name)}${row('Phone', b.phone)}${row('Age, sex', [b.age && `${b.age} years`, b.gender].filter(Boolean).join(', '))}${row('Referred by', b.doctor)}${row('Payment', b.payment)}</dl>
            <table><thead><tr><th>Test</th><th>Price</th></tr></thead><tbody>${b.lines.map((l) => `<tr><td>${esc(l.name)}</td><td>${rs(l.price)}</td></tr>`).join('')}</tbody>
            <tfoot>${b.tax ? `<tr><td>${esc(b.taxName || 'Tax')}</td><td>${rs(b.tax)}</td></tr>` : ''}<tr class="t"><td>Total</td><td>${rs(b.total)}</td></tr></tfoot></table></body></html>`);
        win.document.close();
        win.focus();
        win.print();
    } catch (e) { win.close(); throw e; }
}

/** The money entry that belongs to a bill. Old entries with a wrongly joined sum are corrected from the tests. */
export function billMoney(b: Bill, entries: Row[]): { tax: number; total: number; commission: number } {
    const e = entries.find((x) => x.invoice_id && x.invoice_id === b.invoice_id && x.type !== 'payout');
    if (!e || Math.abs(money(e.subtotal) - b.total) > 1) return { tax: 0, total: b.total, commission: 0 };
    return { tax: money(e.tax_amount), total: money(e.total_amount), commission: money(e.commission_amount) };
}
export const toPrint = (b: Bill, entries: Row[]): Printed => {
    const m = billMoney(b, entries);
    let lines = b.items.map((i) => ({ name: i.test_name, price: money(i.total_amount) }));
    if (b.fromApp) { try { const t = JSON.parse(b.items[0].tests || '[]'); if (t.length) { lines = t.map((x: Row) => ({ name: x.name, price: money(x.price) })); const rest = money(b.total - lines.reduce((n, l) => n + l.price, 0)); if (rest > 0) lines.push({ name: 'Home visit, platform fee and tax', price: rest }); } } catch { /* the single line above is kept */ } }
    return { number: b.invoice_id || `R${b.items[0].id}`, at: b.at, name: b.patient_name, phone: b.patient_phone, age: b.patient_age, gender: b.patient_gender, doctor: b.doctor_name, payment: b.payment_method || (b.paid ? 'Paid' : 'Not paid'), lines, tax: m.tax, total: m.total };
};

/** The other tests of the same visit, so they are reported together. */
export async function visitOf(id: unknown): Promise<Bill> {
    const first = (await list('lab_requests', `id = ${Number(id)}`))[0];
    if (!first) throw new Error('This request was not found.');
    const same = first.invoice_id ? await list('lab_requests', `invoice_id = '${String(first.invoice_id).replace(/[^\w-]/g, '')}' ORDER BY id`) : await list('lab_requests', `patient_phone = '${String(first.patient_phone).replace(/[^\d+]/g, '')}' ORDER BY id`);
    return bills(same).find((b) => b.items.some((i) => String(i.id) === String(first.id)))!;
}
