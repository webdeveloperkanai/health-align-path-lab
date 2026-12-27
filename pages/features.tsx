import Link from 'next/link';
import FrontLayout from '@/components/FrontLayout';
import { Closing, Hero, Section, Tasks } from '@/components/PublicSite';

const PARTS = [
    { id: 'requests', title: 'Requests', items: [
        { title: 'At the counter', text: 'Add a patient, choose the tests, print the bill.' },
        { title: 'From the app', text: 'Patients book tests or send a prescription. New ones are counted beside the menu.' },
        { title: 'Home collection', text: 'The address and the agreed time are in the request.' },
        { title: 'Your test list', text: 'Take tests from the catalogue and set your own prices.' },
    ] },
    { id: 'reports', title: 'Reports', items: [
        { title: 'Prepared lines', text: 'Each test opens with its measurements, units and normal ranges. Change them where your method differs.' },
        { title: 'High and low', text: 'A result outside a plain range is marked while you type.' },
        { title: 'Your letterhead', text: 'Your name, address, colour and pathologist on every report, with observations and a conclusion if you write them.' },
        { title: 'Or upload', text: 'Send a report your machine has already made.' },
    ] },
    { id: 'patients', title: 'Patients', items: [
        { title: 'All visits together', text: 'Open a patient to see earlier tests, reports and bills.' },
        { title: 'On their phone', text: 'Patients who booked in the app keep their reports there.' },
    ] },
    { id: 'people', title: 'Staff, agents and doctors', items: [
        { title: 'Staff', text: 'Keep the people of your laboratory with role, phone and photo.' },
        { title: 'Agents', text: 'Set a commission, see what you owe and record what you paid.' },
        { title: 'Referring doctors', text: 'See how many patients came through each doctor.' },
    ] },
    { id: 'money', title: 'Money', items: [
        { title: 'Bills and income', text: 'Billed today and this month, paid and not paid, for any period.' },
        { title: 'Wallet and payouts', text: 'What patients paid online is added when the report is completed. Ask for a payout when you want.' },
    ] },
];

export default function Page() {
    return (
        <FrontLayout title="What it does" description="Requests, home collection, sample tracking, report writing, bills, agent commission and payouts for laboratories.">
            <Hero title="From the first call to the finished report" text="Everything here is in the portal today." actions={PARTS.map((p) => <a key={p.id} href={`#${p.id}`} className="ha-btn ha-btn-plain">{p.title}</a>)} />
            {PARTS.map((p) => <div key={p.id} id={p.id} className="scroll-mt-16"><Section title={p.title}><Tasks items={p.items} /></Section></div>)}
            <Closing title="Try it at your own counter" text="Start with your phone and add one patient." action={<Link href="/login" className="ha-btn !min-h-12 bg-white !px-6 text-brand-700 hover:bg-brand-50">Open your laboratory</Link>} />
        </FrontLayout>
    );
}
