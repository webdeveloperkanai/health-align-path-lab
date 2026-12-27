'use client';
// Page parts shared by the portals. Edit it in portal_ui/ and run portal_ui/sync.sh.
import { useEffect, useId, useMemo, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, ChevronsUpDown, Download, Search, X } from 'lucide-react';

export type Row = Record<string, any>;
export const rupees = (v: unknown) => { const n = Number(v) || 0; return `${n < 0 ? '−' : ''}₹${Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`; };
/** "28 Feb 2027" from yyyy-mm-dd or a time stamp; other text is kept as it is. */
export const dateText = (v: unknown) => { const t = String(v ?? '').trim().replace(/^(\d\d)-(\d\d)-(\d{4})$/, '$3-$2-$1'); if (!/^\d{4}-\d\d-\d\d/.test(t)) return t; const d = new Date(`${t.slice(0, 10)}T12:00:00`); return Number.isNaN(d.getTime()) ? t : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };

export function PageHead({ title, about, children }: { title: string; about?: ReactNode; children?: ReactNode }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
            <div className="max-w-2xl">
                <h1 className="text-2xl font-semibold">{title}</h1>
                {about && <p className="mt-1 text-sm text-muted">{about}</p>}
            </div>
            {children && <div className="flex flex-wrap gap-2">{children}</div>}
        </div>
    );
}

export function Btn({ kind = 'primary', busy, className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { 'data-focus'?: boolean; kind?: 'primary' | 'plain' | 'danger' | 'quiet'; busy?: boolean }) {
    return <button type="button" {...props} disabled={props.disabled || busy} className={`ha-btn ha-btn-${kind} ${className}`}>{busy ? 'Please wait…' : children}</button>;
}

export type Tone = 'good' | 'wait' | 'danger' | 'info' | 'plain';
const TONES: Record<Tone, string> = { good: 'bg-green-100 text-green-700', wait: 'bg-amber-100 text-amber-600', danger: 'bg-red-100 text-red-600', info: 'bg-blue-100 text-blue-600', plain: 'bg-gray-100 text-gray-600' };
export const toneOf = (status: unknown): Tone => {
    const s = String(status ?? '').toLowerCase();
    if (/paid$|complete|active|approved|confirm|deliver|received|in stock|present|ready/.test(s) && !/unpaid|inactive|not /.test(s)) return 'good';
    if (/cancel|reject|fail|out of|expired|absent|inactive|refund/.test(s)) return 'danger';
    if (/pending|new|await|low|unpaid|not paid|transit|due/.test(s)) return 'wait';
    return /process|collect|progress/.test(s) ? 'info' : 'plain';
};
export function Tag({ children, tone }: { children: ReactNode; tone?: Tone }) {
    return <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${TONES[tone ?? toneOf(children)]}`}>{children}</span>;
}

/** Key figures in one strip. Give a hint when a figure needs a period or a rule. */
export function Figures({ items }: { items: { label: string; value: ReactNode; hint?: string }[] }) {
    return (
        <dl className="ha-panel mb-6 grid grid-cols-2 overflow-hidden lg:flex">
            {items.map((f) => (
                <div key={f.label} className="flex-1 border-b border-r border-line px-5 py-4 last:border-r-0 lg:border-b-0">
                    <dt className="text-sm text-muted">{f.label}</dt>
                    <dd className="mt-1 text-2xl font-semibold tabular-nums">{f.value}</dd>
                    {f.hint && <dd className="text-xs text-muted">{f.hint}</dd>}
                </div>
            ))}
        </dl>
    );
}

export function Panel({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section className={`ha-panel ${className}`}>
            {title && <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5"><h2 className="font-semibold">{title}</h2>{action}</div>}
            {children}
        </section>
    );
}

export function Notice({ title, children, action, error }: { title: string; children?: ReactNode; action?: ReactNode; error?: boolean }) {
    return (
        <div role={error ? 'alert' : 'status'} className="px-6 py-12 text-center">
            <p className={`font-semibold ${error ? 'text-red-600' : ''}`}>{title}</p>
            {children && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
    return (
        <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
            <span className="mb-1.5 block text-sm font-semibold">{label}</span>
            {children}
            {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
        </label>
    );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
    const ref = useRef<HTMLDialogElement>(null), id = useId();
    useEffect(() => { const d = ref.current; if (d && !d.open) { d.showModal(); d.querySelector<HTMLElement>('[data-body] :is(input, select, textarea, [data-focus])')?.focus(); } }, []);
    return (
        <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose(); }} className={`m-auto max-h-[92vh] w-[calc(100%-1.5rem)] overflow-hidden rounded-xl bg-white p-0 text-ink shadow-2xl backdrop:bg-gray-950/40 ${wide ? 'max-w-3xl' : 'max-w-xl'}`}>
            <div className="flex max-h-[92vh] flex-col">
                <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                    <h2 id={id} className="text-lg font-semibold">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-muted hover:bg-gray-100"><X className="h-5 w-5" /></button>
                </div>
                <div data-body className="overflow-y-auto p-5">{children}</div>
            </div>
        </dialog>
    );
}

export interface FormField { name: string; label: string; type?: 'text' | 'tel' | 'email' | 'number' | 'date' | 'textarea' | 'select' | 'file'; options?: string[]; required?: boolean; hint?: string; step?: string; min?: string; value?: string | number; wide?: boolean }

/** A form in a window. `onSave` throws an Error with a readable message when saving fails. */
export function FormModal({ title, fields, values = {}, save = 'Save', onSave, onClose, wide }: { title: string; fields: FormField[]; values?: Row; save?: string; onSave: (values: Row) => Promise<unknown>; onClose: () => void; wide?: boolean }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const submit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const out: Row = {};
        for (const [k, v] of new FormData(e.currentTarget)) if (!(v instanceof File) || v.size > 0) out[k] = typeof v === 'string' ? v.trim() : v;
        setBusy(true);
        setError('');
        try { await onSave(out); onClose(); } catch (x) { setError((x as Error).message || 'Not saved. Please try again.'); setBusy(false); }
    };
    return (
        <Modal title={title} onClose={onClose} wide={wide}>
            <form onSubmit={submit}>
                <div className="grid gap-4 sm:grid-cols-2">
                    {fields.map((f) => {
                        const p = { name: f.name, required: f.required, defaultValue: String(values[f.name] ?? f.value ?? ''), className: 'ha-input' };
                        return (
                            <Field key={f.name} label={f.required ? f.label : `${f.label} (optional)`} hint={f.hint} wide={f.wide || f.type === 'textarea' || f.type === 'file'}>
                                {f.type === 'textarea' ? <textarea {...p} rows={3} />
                                    : f.type === 'select' ? <select {...p}>{!f.required && <option value="">Not set</option>}{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
                                        : f.type === 'file' ? <input type="file" name={f.name} accept="image/png,image/jpeg,image/webp" className="ha-input" />
                                            : <input {...p} type={f.type ?? 'text'} step={f.step} min={f.min} />}
                            </Field>
                        );
                    })}
                </div>
                {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
                <div className="mt-6 flex justify-end gap-2"><Btn kind="plain" onClick={onClose}>Cancel</Btn><button type="submit" disabled={busy} className="ha-btn ha-btn-primary">{busy ? 'Saving…' : save}</button></div>
            </form>
        </Modal>
    );
}

export interface Column { key: string; label: string; right?: boolean; render?: (row: Row) => ReactNode; /** What sorting, searching and the CSV use. */ value?: (row: Row) => string | number }

const cell = (c: Column, r: Row) => (c.value ? c.value(r) : r[c.key]) ?? '';
export function saveCsv(name: string, columns: Column[], rows: Row[]) {
    // A leading = + - @ would run as a formula in a spreadsheet.
    const q = (v: unknown) => { const t = String(v ?? ''); return `"${(/^[=+\-@]/.test(t) && Number.isNaN(Number(t)) ? `'${t}` : t).replace(/"/g, '""')}"`; };
    const text = [['SL no', ...columns.map((c) => c.label)].map(q), ...rows.map((r, i) => [q(i + 1), ...columns.map((c) => q(cell(c, r)))])].map((l) => l.join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv' }));
    a.download = `${name}-${new Date().toLocaleDateString('en-CA')}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const SIZES = [10, 25, 50, 100];
/** The one table for every list of records: serial number, live search, filters, sorting, rows per page, pages and CSV. `rows` is null while loading. */
export function DataTable({ name, columns, rows, error, onRetry, empty, actions, filters = [], pageSize: startSize = 10, onRow }: {
    name: string; columns: Column[]; rows: Row[] | null; error?: string; onRetry?: () => void; empty: { title: string; body?: string; action?: ReactNode };
    actions?: (row: Row) => ReactNode; filters?: { label: string; test: (row: Row) => boolean }[]; pageSize?: number; onRow?: (row: Row) => void;
}) {
    const [q, setQ] = useState(''), [filter, setFilter] = useState(-1), [page, setPage] = useState(0), [pageSize, setPageSize] = useState(startSize);
    const [sort, setSort] = useState<{ key: string; up: boolean } | null>(null);
    const shown = useMemo(() => {
        const words = q.toLowerCase().split(/\s+/).filter(Boolean);
        let out = (rows ?? []).filter((r) => (filter < 0 || !filters[filter] || filters[filter].test(r)) && words.every((w) => columns.some((c) => String(cell(c, r)).toLowerCase().includes(w))));
        const by = sort && columns.find((c) => c.key === sort.key);
        if (by) out = [...out].sort((a, b) => { const x = cell(by, a), y = cell(by, b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en', { numeric: true })) * (sort!.up ? 1 : -1); });
        return out;
    }, [rows, q, filter, sort, columns, filters]);
    useEffect(() => setPage(0), [q, filter, sort, pageSize]);
    const pages = Math.max(1, Math.ceil(shown.length / pageSize)), at = Math.min(page, pages - 1);
    // The first and last page and those around the current one; 0 stands for a gap.
    const near = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - 1 - at) <= 1), steps = near.flatMap((n, i) => (i && n - near[i - 1] > 1 ? [0, n] : [n]));

    return (
        <section className="ha-panel overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
                <label className="relative min-w-52 flex-1">
                    <span className="sr-only">Search</span>
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="ha-input !pl-9" />
                </label>
                {filters.length > 0 && (
                    <select aria-label="Filter" value={filter} onChange={(e) => setFilter(Number(e.target.value))} className="ha-input !w-auto">
                        <option value={-1}>All</option>
                        {filters.map((f, i) => <option key={f.label} value={i}>{f.label}</option>)}
                    </select>
                )}
                <Btn kind="plain" disabled={!shown.length} onClick={() => saveCsv(name, columns, shown)}><Download className="h-4 w-4" />Export CSV</Btn>
            </div>
            {error ? <Notice error title={error} action={onRetry && <Btn kind="plain" onClick={onRetry}>Try again</Btn>} />
                : rows === null ? <div role="status" aria-label="Loading" className="space-y-3 p-5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-9 rounded bg-gray-100" />)}</div>
                    : !rows.length ? <Notice title={empty.title} action={empty.action}>{empty.body}</Notice>
                        : !shown.length ? <Notice title="Nothing matches your search" action={<Btn kind="plain" onClick={() => { setQ(''); setFilter(-1); }}>Clear search</Btn>} />
                            : (
                                <div className="relative overflow-x-auto">
                                    {/* On a phone every row becomes a card, so nothing hides to the side. */}
                                    <table className="block w-full text-left text-sm sm:table">
                                        <thead className="hidden bg-gray-50 text-muted sm:table-header-group">
                                            <tr>
                                                <th className="w-px whitespace-nowrap px-4 py-2.5 font-semibold">SL no</th>
                                                {columns.map((c) => (
                                                    <th key={c.key} aria-sort={sort?.key === c.key ? (sort.up ? 'ascending' : 'descending') : undefined} className={`whitespace-nowrap px-4 py-2.5 font-semibold ${c.right ? 'text-right' : ''}`}>
                                                        <button type="button" onClick={() => setSort({ key: c.key, up: sort?.key === c.key ? !sort.up : true })} className="inline-flex items-center gap-1 hover:text-ink">
                                                            {c.label}{sort?.key !== c.key ? <ChevronsUpDown aria-hidden className="h-3.5 w-3.5 text-gray-400" /> : sort.up ? <ChevronUp aria-hidden className="h-3.5 w-3.5" /> : <ChevronDown aria-hidden className="h-3.5 w-3.5" />}
                                                        </button>
                                                    </th>
                                                ))}
                                                {actions && <th className="sticky right-0 bg-gray-50 px-4"><span className="sr-only">Actions</span></th>}
                                            </tr>
                                        </thead>
                                        <tbody className="block divide-y divide-line sm:table-row-group">
                                            {shown.slice(at * pageSize, (at + 1) * pageSize).map((r, i) => (
                                                <tr key={r.id ?? i} onClick={onRow && (() => onRow(r))} className={`block py-3 sm:table-row sm:py-0 ${onRow ? 'cursor-pointer hover:bg-gray-50' : ''}`}>
                                                    <td className="flex gap-3 px-4 py-1 tabular-nums text-muted sm:table-cell sm:py-3"><span className="w-28 shrink-0 sm:hidden">SL no</span>{at * pageSize + i + 1}</td>
                                                    {columns.map((c) => <td key={c.key} className={`flex items-start gap-3 px-4 py-1 sm:table-cell sm:py-3 ${c.right ? 'tabular-nums sm:text-right' : ''}`}><span className="w-28 shrink-0 text-muted sm:hidden">{c.label}</span><div className="min-w-0">{c.render ? c.render(r) : cell(c, r) === '' ? <span className="text-gray-400">Not set</span> : String(cell(c, r))}</div></td>)}
                                                    {actions && <td className="block bg-white px-4 py-2 sm:sticky sm:right-0 sm:table-cell sm:border-l sm:border-line sm:text-right" onClick={(e) => e.stopPropagation()}><div className="flex flex-wrap gap-1 sm:flex-nowrap sm:justify-end">{actions(r)}</div></td>}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
            {shown.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-sm text-muted print:hidden">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <label className="flex items-center gap-2">Rows per page<select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="ha-input !w-auto">{[...new Set([...SIZES, startSize])].sort((a, b) => a - b).map((n) => <option key={n}>{n}</option>)}</select></label>
                        <span role="status">Showing {at * pageSize + 1} to {Math.min(shown.length, (at + 1) * pageSize)} of {shown.length}{rows && shown.length < rows.length && `, found in ${rows.length}`}</span>
                    </div>
                    <nav aria-label="Pages" className="flex flex-wrap items-center gap-1">
                        <Btn kind="plain" disabled={at === 0} onClick={() => setPage(at - 1)}>Previous</Btn>
                        {steps.map((n, i) => (n ? <Btn key={n} kind={n - 1 === at ? 'primary' : 'plain'} aria-label={`Page ${n}`} aria-current={n - 1 === at ? 'page' : undefined} onClick={() => setPage(n - 1)}>{n}</Btn> : <span key={`gap${i}`} className="px-1">…</span>))}
                        <Btn kind="plain" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Next</Btn>
                    </nav>
                </div>
            )}
        </section>
    );
}

/** Loads rows once and again on `reload`. `rows` is null until the first answer. */
export function useRows(load: () => Promise<Row[]>) {
    const [rows, setRows] = useState<Row[] | null>(null);
    const [error, setError] = useState('');
    const latest = useRef(load);
    latest.current = load;
    const reload = useRef(async () => {
        try { setRows(await latest.current()); setError(''); } catch (e) { setError((e as Error).message || 'The list could not be loaded.'); }
    }).current;
    useEffect(() => { void reload(); }, [reload]);
    return { rows, error, reload };
}

/** Asks before something that cannot be undone. */
export function Confirm({ title, children, action, danger = true, onYes, onClose }: { title: string; children: ReactNode; action: string; danger?: boolean; onYes: () => Promise<unknown>; onClose: () => void }) {
    const [busy, setBusy] = useState(false), [error, setError] = useState('');
    const yes = async () => { setBusy(true); setError(''); try { await onYes(); onClose(); } catch (e) { setError((e as Error).message); setBusy(false); } };
    return (
        <Modal title={title} onClose={onClose}>
            <div className="text-sm text-gray-700">{children}</div>
            {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
            <div className="mt-6 flex justify-end gap-2"><Btn kind="plain" onClick={onClose}>Keep it</Btn><Btn kind={danger ? 'danger' : 'primary'} busy={busy} onClick={yes}>{action}</Btn></div>
        </Modal>
    );
}
