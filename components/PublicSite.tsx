'use client';
// Parts of the public pages. The doctor, laboratory and pharmacy portals have the same copy; change all three together.
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, Mail, MapPin, Menu, Phone, Star, X } from 'lucide-react';
import { Mark } from '@/components/PortalShell';
import { dataApi, haApi } from '@/lib/haClient';
import { SupportMail, SupportPhone, SupportText } from '@/components/Support';

type L = { label: string; href: string };

interface Site { portal: string; links: L[]; legal: L[]; signIn: string; path: string }

export function SiteHeader({ portal, links, signIn, path }: Omit<Site, 'legal'>) {
    const [open, setOpen] = useState(false);
    const item = (l: L) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} aria-current={path === l.href ? 'page' : undefined} className={`block rounded-lg px-3 py-2 text-sm hover:bg-gray-100 ${path === l.href ? 'font-semibold text-brand-700' : 'text-gray-700'}`}>{l.label}</Link>;
    return (
        <header className="sticky top-0 z-40 border-b border-line bg-white font-sans text-ink">
            <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-5">
                <Link href="/" className="mr-auto flex min-w-0 items-center gap-3"><Mark /><span className="truncate font-semibold">Health Align <span className="font-normal text-muted">{portal}</span></span></Link>
                <nav aria-label="Main" className="hidden gap-1 md:flex">{links.map(item)}</nav>
                <Link href={signIn} className="ha-btn ha-btn-primary md:ml-3">Let’s start</Link>
                <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="rounded-lg p-2.5 hover:bg-gray-100 md:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
            </div>
            {open && <nav aria-label="Main" className="border-t border-line p-3 md:hidden">{links.map(item)}</nav>}
        </header>
    );
}

const OTHERS: L[] = [{ label: 'For patients', href: 'https://healthalign.in' }, { label: 'Doctor portal', href: 'https://doctor.healthalign.in' }, { label: 'Laboratory portal', href: 'https://lab.healthalign.in' }, { label: 'Pharmacy portal', href: 'https://pharmacy.healthalign.in' }];

export function SiteFooter({ portal, links, legal }: Pick<Site, 'portal' | 'links' | 'legal'>) {
    const list = (title: string, items: L[]) => <nav aria-label={title}><p className="font-semibold">{title}</p><ul className="mt-3 space-y-2">{items.map((l) => <li key={l.href}><Link href={l.href} className="text-gray-600 hover:text-ink hover:underline">{l.label}</Link></li>)}</ul></nav>;
    return (
        <footer className="border-t border-line bg-gray-50 font-sans text-ink">
            <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 text-sm sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
                <div className="max-w-xs">
                    <p className="flex items-center gap-3 text-base font-semibold"><Mark />Health Align {portal}</p>
                    <SupportPhone className="mt-5 flex items-center gap-2 text-gray-700 hover:text-ink"><Phone aria-hidden className="h-4 w-4" /></SupportPhone>
                    <p className="mt-1 pl-6 text-muted"><SupportText show="hours" /></p>
                    <SupportMail className="mt-3 flex items-center gap-2 text-gray-700 hover:text-ink"><Mail aria-hidden className="h-4 w-4" /><SupportText show="email" /></SupportMail>
                    <p className="mt-3 flex gap-2 text-gray-700"><MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /><span><SupportText show="address" /></span></p>
                </div>
                {list('This portal', links)}{list('Health Align', OTHERS.filter((o) => !o.label.startsWith(portal)))}{list('Rules', legal)}
            </div>
            <p className="border-t border-line px-5 py-5 text-center text-xs text-muted">© {new Date().getFullYear()} HealthAlign Platforms Private Limited</p>
        </footer>
    );
}

export function PublicSite({ children, ...site }: Site & { children: ReactNode }) {
    return <div className="flex min-h-screen flex-col bg-white font-sans text-ink"><SiteHeader {...site} /><main className="flex-1">{children}</main><SiteFooter {...site} /></div>;
}

/** Opening of a public page: what it is, what to do next, and a real piece of the product. */
export function Hero({ title, text, actions, children }: { title: string; text: string; actions?: ReactNode; children?: ReactNode }) {
    return (
        <section className="border-b border-line bg-page">
            <div className={`mx-auto max-w-6xl gap-12 px-5 py-14 md:py-20 ${children ? 'grid items-center lg:grid-cols-2' : ''}`}>
                <div className="max-w-xl">
                    <h1 className="text-4xl font-semibold md:text-5xl">{title}</h1>
                    <p className="mt-5 text-lg text-gray-600">{text}</p>
                    {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
                </div>
                {children}
            </div>
        </section>
    );
}

export function Section({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
    return (
        <section className="mx-auto max-w-6xl px-5 py-14 md:py-16">
            <h2 className="text-3xl font-semibold">{title}</h2>
            {text && <p className="mt-3 max-w-2xl text-gray-600">{text}</p>}
            <div className="mt-8">{children}</div>
        </section>
    );
}

/** Things the product does, as a plain two-column list. */
export function Tasks({ items }: { items: { title: string; text: string }[] }) {
    return <dl className="grid gap-x-12 border-t border-line md:grid-cols-2">{items.map((i) => <div key={i.title} className="border-b border-line py-5"><dt className="text-lg font-semibold">{i.title}</dt><dd className="mt-1 text-gray-600">{i.text}</dd></div>)}</dl>;
}

export function Closing({ title, text, action }: { title: string; text: string; action: ReactNode }) {
    return <section className="bg-brand-700 text-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-12"><div className="max-w-xl"><h2 className="text-3xl font-semibold">{title}</h2><p className="mt-2 text-brand-100">{text}</p></div>{action}</div></section>;
}

/** Why somebody should change: the usual way beside this one, point by point. */
export function Reasons({ usual, items }: { usual: string; items: { about: string; before: string; now: string }[] }) {
    return (
        <div className="overflow-hidden rounded-xl border border-line">
            <div aria-hidden className="hidden bg-gray-50 text-sm font-semibold md:grid md:grid-cols-[1fr_1.5fr_1.5fr]"><span className="px-6 py-3" /><span className="px-6 py-3 text-muted">{usual}</span><span className="bg-brand-50 px-6 py-3 text-brand-700">With Health Align</span></div>
            <dl>{items.map((i) => (
                <div key={i.about} className="border-t border-line first:border-t-0 md:grid md:grid-cols-[1fr_1.5fr_1.5fr] md:first:border-t">
                    <dt className="px-6 pt-5 text-lg font-semibold md:py-5">{i.about}</dt>
                    <dd className="px-6 py-2 text-gray-600 md:py-5"><span className="text-sm text-muted md:hidden">{usual}: </span>{i.before}</dd>
                    <dd className="bg-brand-50 px-6 py-3 md:py-5"><span className="text-sm text-brand-700 md:hidden">With Health Align: </span>{i.now}</dd>
                </div>
            ))}</dl>
        </div>
    );
}

/** One part of the work, explained beside a piece of the product. */
export function Show({ title, text, points, children, turn, id }: { title: string; text: string; points: string[]; children: ReactNode; turn?: boolean; id?: string }) {
    return (
        <section id={id} className={`scroll-mt-16 border-t border-line ${turn ? 'bg-page' : 'bg-white'}`}>
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:py-20 lg:grid-cols-2 lg:gap-16">
                <div className={turn ? 'lg:order-2' : ''}>
                    <h2 className="text-3xl font-semibold">{title}</h2><p className="mt-3 max-w-xl text-lg text-gray-600">{text}</p>
                    <ul className="mt-6 max-w-xl space-y-3">{points.map((p) => <li key={p} className="flex gap-3"><Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" /><span>{p}</span></li>)}</ul>
                </div>
                <div className="min-w-0">{children}</div>
            </div>
        </section>
    );
}
/** A piece of the product with invented names, and a line that says so. */
export function Example({ note, children }: { note: string; children: ReactNode }) {
    return <figure className="mx-auto w-full max-w-lg"><div className="ha-panel overflow-hidden shadow-lg">{children}</div><figcaption className="mt-3 text-center text-sm text-muted">{note}</figcaption></figure>;
}

export interface Question { q: string; a: string }
export function Questions({ items }: { items: Question[] }) {
    return (
        <div className="max-w-3xl divide-y divide-line border-y border-line">
            {items.map((i) => <details key={i.q} className="group"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">{i.q}<ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" /></summary><p className="-mt-1 pb-5 text-gray-600">{i.a}</p></details>)}
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })) }).replace(/</g, '\\u003c') }} />
        </div>
    );
}

export type PortalKey = 'doctor' | 'lab' | 'pharmacy';
interface Voice { id: number; name: string; line: string; rating: number; text: string }
interface Facts { doctors: number; labs: number; pharmacies: number; towns: number; specialities: number; voices: Voice[] }
const asked: Partial<Record<PortalKey, Promise<Facts | null>>> = {};
function useFacts(portal: PortalKey): Facts | null | undefined {
    const [facts, set] = useState<Facts | null | undefined>(undefined);
    useEffect(() => {
        let on = true;
        void (asked[portal] ??= haApi<Facts>('partners', { portal }).then((r) => r.data)).then((f) => { if (!f) delete asked[portal]; if (on) set(f ?? null); });
        return () => { on = false; };
    }, [portal]);
    return facts;
}
/** Counted from the real records when the page opens. */
export function Numbers({ portal }: { portal: PortalKey }) {
    const f = useFacts(portal);
    // Without an answer from the server there is nothing to count, so no empty labels are left on the page.
    if (f === null) return null;
    const items = [[f?.doctors, 'doctors listed'], portal === 'doctor' ? [f?.specialities, 'specialities'] : [f?.pharmacies, 'pharmacies listed'], [f?.labs, 'laboratories listed'], [f?.towns, 'towns and cities']] as const;
    return (
        <section aria-label="Health Align today" className="border-t border-line bg-white">
            <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-5 py-10 md:grid-cols-4">{items.map(([n, label]) => <div key={label} className="flex flex-col-reverse"><dt className="text-gray-600">{label}</dt><dd className="min-h-10 text-4xl font-semibold tabular-nums text-brand-700">{n?.toLocaleString('en-IN') ?? <span aria-hidden className="block h-9 w-16 animate-pulse rounded-lg bg-gray-100 motion-reduce:animate-none" />}</dd></div>)}</dl>
        </section>
    );
}
/** Words of people who use the portal, after an admin allowed them. Nothing is shown until somebody has written. */
export function Voices({ portal, title }: { portal: PortalKey; title: string }) {
    const voices = useFacts(portal)?.voices ?? [];
    if (!voices.length) return null;
    return (
        <section className="border-t border-line bg-page">
            <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
                <h2 className="text-3xl font-semibold">{title}</h2>
                <ul className={`mt-8 grid gap-5 ${voices.length > 1 ? 'md:grid-cols-2' : 'max-w-2xl'} ${voices.length > 2 ? 'lg:grid-cols-3' : ''}`}>{voices.map((v) => (
                    <li key={v.id} className="ha-panel flex flex-col p-6">
                        <p role="img" aria-label={`${v.rating} of 5 stars`} className="flex gap-0.5">{[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden className={`h-4 w-4 ${n <= v.rating ? 'fill-amber-500 text-amber-500' : 'text-gray-300'}`} />)}</p>
                        <blockquote className="mt-3 flex-1 text-lg">{v.text}</blockquote>
                        <p className="mt-5 font-semibold">{v.name}</p>{v.line && <p className="text-sm text-muted">{v.line}</p>}
                    </li>
                ))}</ul>
            </div>
        </section>
    );
}

/** Saves to the same inbox as the main website's contact form. */
export function ContactForm({ portal, topics }: { portal: string; topics: string[] }) {
    const [state, setState] = useState<'' | 'busy' | 'sent'>(''), [error, setError] = useState('');
    const send = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        setState('busy'); setError('');
        const r = await dataApi.create('contact_messages', { ...v, subject: `${portal}: ${v.subject}` });
        if (r.err) { setError(r.msg || 'The message was not sent. Please try again or call us.'); setState(''); } else setState('sent');
    };
    if (state === 'sent') return <div role="status" className="ha-panel p-8"><p className="text-xl font-semibold">Message sent</p><p className="mt-2 text-gray-600">We will reply to the phone number or email you gave.</p><button type="button" onClick={() => setState('')} className="ha-btn ha-btn-plain mt-5">Send another message</button></div>;
    const label = (text: string, field: ReactNode, wide?: boolean) => <label className={`block ${wide ? 'sm:col-span-2' : ''}`}><span className="mb-1.5 block text-sm font-semibold">{text}</span>{field}</label>;
    return (
        <form onSubmit={send} className="ha-panel grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
            <h2 className="text-2xl font-semibold sm:col-span-2">Send a message</h2>
            {label('What is it about?', <select name="subject" required defaultValue="" className="ha-input"><option value="" disabled>Choose one</option>{topics.map((t) => <option key={t}>{t}</option>)}</select>, true)}
            {label('Your name', <input name="name" autoComplete="name" required className="ha-input" />)}
            {label('Mobile number', <input name="phone" type="tel" autoComplete="tel" required className="ha-input" />)}
            {label('Email (optional)', <input name="email" type="email" autoComplete="email" className="ha-input" />, true)}
            {label('Message', <textarea name="message" rows={5} required className="ha-input" />, true)}
            {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
            <button disabled={state === 'busy'} className="ha-btn ha-btn-primary justify-self-start !min-h-12 !px-6">{state === 'busy' ? 'Sending…' : 'Send message'}</button>
        </form>
    );
}
