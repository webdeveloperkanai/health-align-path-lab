// Pieces of the product on the public pages. All names in them are examples.
import { useState } from 'react';
import { flag } from '@/components/Report';

const START = [{ name: 'Haemoglobin', result: '11.2', unit: 'g/dL', range: '12 - 15' }, { name: 'Total WBC', result: '7.4', unit: '10³/µL', range: '4 - 10' }, { name: 'Platelets', result: '250', unit: '10³/µL', range: '150 - 410' }];
/** The visitor can type a result and see what the real report does with it. */
export function TryReport() {
    const [rows, setRows] = useState(START);
    return (
        <div className="p-5 text-sm sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b-2 border-brand-600 pb-3"><span><span className="block text-xl font-semibold text-brand-700">Your Laboratory</span><span className="text-muted">Your address and phone</span></span><span className="text-right font-semibold">Laboratory report</span></div>
            <p className="flex flex-wrap justify-between gap-2 border-b border-line py-3"><strong>Example Patient, 34, female</strong><span className="text-muted">Complete blood count</span></p>
            <div className="mt-3 grid grid-cols-[1.3fr_1.2fr_1fr] gap-x-3 font-semibold text-brand-700"><span>Test</span><span>Result</span><span>Normal range</span></div>
            {rows.map((r, i) => { const f = flag(r.result, r.range); return (
                <label key={r.name} className="grid grid-cols-[1.3fr_1.2fr_1fr] items-center gap-x-3 border-t border-line py-2.5 first-of-type:mt-2">
                    <span>{r.name}<span className="block text-xs text-muted">{r.unit}</span></span>
                    <span className="flex flex-wrap items-center gap-2"><input inputMode="decimal" value={r.result} onChange={(e) => setRows(rows.map((x, n) => (n === i ? { ...x, result: e.target.value.replace(/[^\d.]/g, '').slice(0, 6) } : x)))} className={`ha-input !w-20 font-semibold tabular-nums ${f ? '!text-red-600' : ''}`} /><span role="status" className="font-semibold text-red-600">{f}</span></span>
                    <span className="text-muted">{r.range}</span>
                </label>
            ); })}
            <p className="mt-4 border-t border-line pt-4 text-right text-muted">Your pathologist&apos;s name and registration number</p>
        </div>
    );
}
export function NewPrescription() {
    return (
        <div className="text-sm">
            <p className="flex items-center justify-between border-b border-line px-5 py-4"><strong className="text-base">New prescription</strong><span className="rounded-md bg-amber-100 px-2 py-0.5 font-semibold text-amber-700">Call the patient</span></p>
            <dl className="divide-y divide-line px-5">{[['Patient', 'Example Patient, 52, male'], ['Collection', 'From home, tomorrow 7:30 AM'], ['Fasting blood sugar', '₹80'], ['Lipid profile', '₹450']].map(([a, b]) => <div key={a} className="flex justify-between gap-4 py-3"><dt className="text-muted">{a}</dt><dd className="text-right font-semibold">{b}</dd></div>)}</dl>
            <p className="flex justify-between border-t border-line bg-gray-50 px-5 py-4 text-base"><span>Total, as agreed</span><strong>₹530</strong></p>
        </div>
    );
}
export function SamplePath() {
    return <ol className="divide-y divide-line">{[['Samples to collect', '4', 'Who, where and at what time'], ['Samples collected', '3', 'Waiting for the machine'], ['In processing', '6', 'Enter results or upload the report'], ['Completed reports', '21', 'The patient can open them']].map(([a, n, b]) => <li key={a} className="flex items-center gap-5 px-6 py-5"><span className="w-10 text-right text-3xl font-semibold tabular-nums text-brand-700">{n}</span><span><span className="block font-semibold">{a}</span><span className="text-sm text-muted">{b}</span></span></li>)}</ol>;
}
