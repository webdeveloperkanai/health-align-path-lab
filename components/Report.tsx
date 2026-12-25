// The lab report, shown in the laboratory portal and to patients. Edit it in portal_ui/ and run portal_ui/sync.sh.
import type { CSSProperties } from 'react';

export type Row = Record<string, any>;
/** Saved times are in UTC, with or without a "Z". */
export const at = (r: Row) => { const t = String(r.created_at ?? '').trim().replace(' ', 'T'); const d = new Date(/T.*(Z|[+-]\d\d:?\d\d)$/.test(t) ? t : `${t}Z`); return Number.isNaN(d.getTime()) ? new Date(0) : d; };
export interface Param { name: string; result: string; unit: string; range: string }
/** "High" or "Low" when the range is a plain "a - b", "< a" or "> a". Ranges that depend on age or sex are left to the pathologist. */
export function flag(result: string, range: string): '' | 'High' | 'Low' {
    const v = /^\s*-?\d+(\.\d+)?\s*$/.test(result) ? Number(result) : NaN, t = String(range ?? '').trim();
    if (Number.isNaN(v)) return '';
    const n = '(\\d+(?:\\.\\d+)?)', two = new RegExp(`^${n}\\s*(?:-|–|to)\\s*${n}$`).exec(t), up = new RegExp(`^(?:<|≤|<=|up to|below)\\s*${n}$`, 'i').exec(t), low = new RegExp(`^(?:>|≥|>=|above)\\s*${n}$`, 'i').exec(t);
    if (two) return v < Number(two[1]) ? 'Low' : v > Number(two[2]) ? 'High' : '';
    if (up) return v > Number(up[1]) ? 'High' : '';
    return low && v < Number(low[1]) ? 'Low' : '';
}

/** Colours a laboratory can choose. Keys of older report designs map to the nearest one. */
export const COLOURS: Record<string, { name: string; hex: string }> = {
    clinical_green: { name: 'Green', hex: '#0B6655' }, professional_navy: { name: 'Navy', hex: '#17458F' }, professional_bw: { name: 'Black and white', hex: '#111111' }, bold_red: { name: 'Red', hex: '#9E1B1B' }, elegant_purple: { name: 'Purple', hex: '#5B2A86' }, warm_orange: { name: 'Orange', hex: '#A34A00' },
};
const OLD: Record<string, string> = { corporate_blue: 'professional_navy', vibrant_indigo: 'professional_navy', horizontal_layout: 'professional_navy', gradient_headers: 'professional_navy', fresh_teal: 'clinical_green', natural_olive: 'clinical_green', luxury_gold: 'warm_orange', classic_medical: 'professional_bw', modern_minimalist: 'professional_bw', tech_gray: 'professional_bw' };
export const colourKey = (key: unknown) => (String(key) in COLOURS ? String(key) : OLD[String(key)] ?? 'clinical_green');

export interface Results { tests: Record<string, Param[]>; observations: string; conclusion: string }
export function readResults(items: Row[]): Results {
    const out: Results = { tests: {}, observations: '', conclusion: '' };
    for (const r of items) {
        try { const p = JSON.parse(r.report_payload || 'null'); if (p) { out.tests[r.id] = p.parameters ?? []; out.observations = p.observations || out.observations; out.conclusion = p.conclusion || out.conclusion; } } catch { /* an unreadable entry counts as no result */ }
    }
    return out;
}

/** The printed report. Plain inline colours, so the PDF looks the same as the screen. It may run over several pages. */
export default function Report({ lab, bill, results }: { lab: Row; bill: { items: Row[]; at: Date } & Row; results: Results }) {
    const c = COLOURS[colourKey(lab.report_format)].hex, grey = '#55657B', line = '1px solid #D9E0E9';
    const td: CSSProperties = { padding: '7px 8px', borderBottom: line, textAlign: 'left', verticalAlign: 'top' }, keep: CSSProperties = { breakInside: 'avoid', pageBreakInside: 'avoid' };
    const day = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), done = bill.items.map((i) => i.completed_at).filter(Boolean).sort().pop();
    const facts = [['Patient', bill.patient_name], ['Report number', bill.invoice_id || `R${bill.items[0].id}`], ['Age, sex', [bill.patient_age && `${bill.patient_age} years`, bill.patient_gender].filter(Boolean).join(', ')], ['Booked on', day(bill.at)], ['Referred by', bill.doctor_name || 'Self'], ['Reported on', day(done ? at({ created_at: done }) : new Date())]];
    return (
        <article style={{ width: '100%', background: '#fff', color: '#14233A', fontSize: 13, lineHeight: 1.45 }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24, borderBottom: `3px solid ${c}`, paddingBottom: 14 }}>
                <div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: c }}>{lab.name || 'Laboratory'}</div>
                    <div style={{ color: grey }}>{[lab.address, lab.city].filter(Boolean).join(', ')}</div>
                    {lab.phone && <div style={{ color: grey }}>Phone {lab.phone}</div>}
                </div>
                <div style={{ fontSize: 16, fontWeight: 600, whiteSpace: 'nowrap' }}>Laboratory report</div>
            </header>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '4px 32px', padding: '14px 0', borderBottom: line }}>
                {facts.map(([k, v]) => <div key={k} style={{ display: 'flex', gap: 10 }}><span style={{ width: 100, flexShrink: 0, color: grey }}>{k}</span><strong style={{ fontWeight: 600 }}>{v || 'Not given'}</strong></div>)}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16 }}>
                <thead><tr style={{ color: c }}>{['Test', 'Result', 'Unit', 'Normal range'].map((h) => <th key={h} style={{ ...td, fontWeight: 600, borderBottom: `1.5px solid ${c}` }}>{h}</th>)}</tr></thead>
                {bill.items.filter((i) => results.tests[i.id]?.length).map((i) => (
                    <tbody key={i.id}>
                        <tr style={keep}><td colSpan={4} style={{ ...td, fontWeight: 700, paddingTop: 14, background: '#F7F9FB' }}>{i.test_name}</td></tr>
                        {results.tests[i.id].map((p, n) => {
                            const f = flag(p.result, p.range);
                            return <tr key={n} style={keep}><td style={{ ...td, width: '42%' }}>{p.name}</td><td style={{ ...td, fontWeight: f ? 700 : 600, color: f ? '#B3261E' : undefined, whiteSpace: 'nowrap' }}>{p.result}{f && ` ${f}`}</td><td style={{ ...td, color: grey }}>{p.unit}</td><td style={{ ...td, color: grey }}>{p.range}</td></tr>;
                        })}
                    </tbody>
                ))}
            </table>
            {([['Observations', results.observations], ['Conclusion', results.conclusion]] as const).map(([k, v]) => v && <div key={k} style={{ ...keep, marginTop: 18 }}><div style={{ fontWeight: 700, color: c }}>{k}</div><div style={{ whiteSpace: 'pre-wrap' }}>{v}</div></div>)}
            <footer style={{ ...keep, marginTop: 44, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 32 }}>
                <div style={{ color: grey, fontSize: 11, maxWidth: 320 }}>Please show this report to your doctor. Results can differ between laboratories and methods.</div>
                <div style={{ textAlign: 'right', borderTop: '1px solid #14233A', paddingTop: 6, minWidth: 190 }}>
                    <strong>{lab.pathologist_name || 'Authorised signatory'}</strong>
                    {lab.pathologist_desig && <div style={{ color: grey }}>{lab.pathologist_desig}</div>}
                    {lab.pathologist_reg && <div style={{ color: grey }}>Reg. no. {lab.pathologist_reg}</div>}
                </div>
            </footer>
        </article>
    );
}
