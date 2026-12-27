'use client';
// About and contact pages. The doctor, laboratory and pharmacy portals have the same copy; change all three together.
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ContactForm, Hero, Numbers, Section, Voices, type PortalKey } from '@/components/PublicSite';
import { SupportMail, SupportPhone, SupportText } from '@/components/Support';
import { officeMap } from '@/lib/support';
import { useSupport } from '@/lib/useSupport';

const COMPANY = 'HealthAlign Platforms Private Limited';
const PARTS: { key: PortalKey | ''; name: string; text: string; href: string }[] = [
    { key: '', name: 'Patients', text: 'Find a doctor by place and speciality, take a numbered time, and keep prescriptions, reports and orders in one account.', href: 'https://healthalign.in' },
    { key: 'doctor', name: 'Doctors', text: 'See the day in order, open earlier visits, write the prescription, and follow the fees.', href: 'https://doctor.healthalign.in' },
    { key: 'lab', name: 'Laboratories', text: 'Read the prescription a patient sends, agree on tests and price, and send the finished report.', href: 'https://lab.healthalign.in' },
    { key: 'pharmacy', name: 'Pharmacies', text: 'Bill at the counter, keep stock right, and prepare orders that arrive with a prescription.', href: 'https://pharmacy.healthalign.in' },
];

/** `own` are the rules that matter only in this portal. */
export function AboutPage({ portal, text, own }: { portal: PortalKey; text: string; own: { title: string; text: string }[] }) {
    const rules = [
        ...own,
        { title: 'Independent partners', text: 'Doctors, laboratories and pharmacies on Health Align work for themselves. They set their own prices and make their own decisions.' },
        { title: 'We do not sell treatment', text: 'Health Align has no health packages of its own and does not tell a patient which medicine or test to take.' },
        { title: 'Records are not for sale', text: 'Each account opens only its own records. We do not sell information about patients or partners.' },
        { title: 'Every rupee has a line', text: 'Money paid online appears in a wallet with its date, its reason and the visit, test or order it belongs to.' },
    ];
    return (
        <>
            <Hero title="We take the waiting out of seeing a doctor" text={text} actions={<><Link href="/contact" className="ha-btn ha-btn-primary !min-h-12 !px-6">Talk to us</Link><a href="https://healthalign.in" className="ha-btn ha-btn-plain !min-h-12 !px-6">See the patient website</a></>} />
            <Section title="Why Health Align exists">
                <div className="grid gap-x-12 gap-y-5 text-lg text-gray-700 md:grid-cols-2">
                    <p>In many towns a visit begins with a trip to the chamber just to get a number, and then hours on a bench. The prescription is on paper, the report is somewhere else, and at the next visit the story starts again.</p>
                    <p>Health Align gives the patient a number with a time before leaving home, and joins the doctor, the laboratory and the pharmacy to the same patient. What one of them writes does not have to be carried by hand to the next.</p>
                </div>
            </Section>
            <Numbers portal={portal} />
            <section className="border-t border-line bg-page">
                <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
                    <h2 className="text-3xl font-semibold">Four groups, one patient</h2>
                    <ul className="mt-8 grid gap-5 md:grid-cols-2">{PARTS.map((p) => (
                        <li key={p.name} className={`rounded-xl border p-6 ${p.key === portal ? 'border-brand-600 bg-brand-50' : 'border-line bg-white'}`}>
                            <p className="text-xl font-semibold">{p.name}</p><p className="mt-2 text-gray-700">{p.text}</p>
                            <p className="mt-4 text-sm">{p.key === portal ? <span className="font-semibold text-brand-700">You are here</span> : <a href={p.href} className="font-semibold text-brand-700 hover:underline">{p.href.replace('https://', '')}</a>}</p>
                        </li>
                    ))}</ul>
                </div>
            </section>
            <Section title="The rules we work by"><dl className="grid gap-x-12 border-t border-line md:grid-cols-2">{rules.map((r) => <div key={r.title} className="border-b border-line py-5"><dt className="text-lg font-semibold">{r.title}</dt><dd className="mt-1 text-gray-600">{r.text}</dd></div>)}</dl></Section>
            <Voices portal={portal} title="From people who use it" />
            <section className="border-t border-line bg-white">
                <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr]">
                    <div>
                        <h2 className="text-3xl font-semibold">The company</h2>
                        <dl className="mt-6 space-y-4">
                            <Line name="Registered name">{COMPANY}</Line>
                            <Line name="Office"><SupportText show="address" /></Line>
                            <Line name="Phone"><SupportPhone className="font-semibold text-brand-700 hover:underline" /></Line>
                            <Line name="Email"><SupportMail className="font-semibold text-brand-700 hover:underline" /></Line>
                        </dl>
                    </div>
                    <OfficeMap />
                </div>
            </section>
        </>
    );
}
const Line = ({ name, children }: { name: string; children: ReactNode }) => <div><dt className="text-sm text-muted">{name}</dt><dd className="mt-0.5">{children}</dd></div>;

function OfficeMap() {
    const { address } = useSupport(), map = officeMap(address);
    if (!address) return null;
    return (
        <div>
            <iframe title={`Map: ${address}`} src={map.embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full rounded-xl border border-line bg-gray-50 md:h-80" />
            <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-semibold text-brand-700"><a href={map.directions} target="_blank" rel="noopener noreferrer" className="hover:underline">Directions to the office</a><a href={map.open} target="_blank" rel="noopener noreferrer" className="hover:underline">Open in Google Maps</a></p>
        </div>
    );
}

export function ContactPage({ name, text, topics, ready }: { name: string; text: string; topics: string[]; ready: { title: string; text: string }[] }) {
    const card = 'ha-panel flex h-full flex-col p-6 hover:border-brand-600';
    return (
        <>
            <section className="border-b border-line bg-page">
                <div className="mx-auto max-w-6xl px-5 py-14 md:py-16">
                    <h1 className="text-4xl font-semibold md:text-5xl">Talk to a person</h1><p className="mt-4 max-w-2xl text-lg text-gray-600">{text}</p>
                    <div className="mt-8 grid gap-4 md:grid-cols-3">
                        <SupportPhone bare className={card}><Phone aria-hidden className="h-6 w-6 text-brand-600" /><span className="mt-4 text-sm text-muted">Call, the fastest way</span><span className="text-xl font-semibold"><SupportText show="phone" /></span><span className="mt-2 flex items-center gap-1.5 text-sm text-muted"><Clock aria-hidden className="h-4 w-4" /><SupportText show="hours" /></span></SupportPhone>
                        <SupportMail subject={`${name}: `} className={card}><Mail aria-hidden className="h-6 w-6 text-brand-600" /><span className="mt-4 text-sm text-muted">Write, best for documents</span><span className="break-words text-xl font-semibold"><SupportText show="email" /></span><span className="mt-2 text-sm text-muted">Send licences and screenshots here</span></SupportMail>
                        <a href="#office" className={card}><MapPin aria-hidden className="h-6 w-6 text-brand-600" /><span className="mt-4 text-sm text-muted">Visit the office</span><span className="font-semibold"><SupportText show="address" /></span><span className="mt-2 text-sm text-muted">Please call before you come</span></a>
                    </div>
                </div>
            </section>
            <section className="bg-white">
                <div className="mx-auto grid max-w-6xl items-start gap-12 px-5 py-14 md:py-16 lg:grid-cols-[1fr_1.4fr]">
                    <div>
                        <h2 className="text-2xl font-semibold">Have this ready</h2><p className="mt-2 text-gray-600">We can then solve it in one call.</p>
                        <dl className="mt-6 divide-y divide-line border-y border-line">{ready.map((r) => <div key={r.title} className="py-4"><dt className="font-semibold">{r.title}</dt><dd className="mt-0.5 text-gray-600">{r.text}</dd></div>)}</dl>
                        <p className="mt-6 text-gray-600">Never tell anybody the code we send you. We do not ask for it.</p>
                        <p className="mt-3 text-gray-600">Many answers are already on the <Link href="/faq" className="font-semibold text-brand-700 hover:underline">questions page</Link>.</p>
                    </div>
                    <ContactForm portal={name} topics={topics} />
                </div>
            </section>
            <section id="office" className="scroll-mt-16 border-t border-line bg-page"><div className="mx-auto max-w-6xl px-5 py-14"><h2 className="text-2xl font-semibold">Our office</h2><p className="mb-6 mt-2 text-gray-600">{COMPANY}, <SupportText show="address" /></p><OfficeMap /></div></section>
        </>
    );
}
