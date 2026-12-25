'use client';
// Shared by the doctor, laboratory and pharmacy portals. Edit it in portal_ui/ and run portal_ui/sync.sh.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Bell, LogOut, Menu, PanelLeft, X, type LucideIcon } from 'lucide-react';
import { dataApi } from '@/lib/haClient';

export interface NavLink { label: string; href: string; icon: LucideIcon; badge?: number; /** Other addresses that belong to this entry. */ also?: string[] }
export interface NavGroup { title?: string; items: NavLink[] }

interface Props {
    portal: string;
    nav: NavGroup[];
    path: string;
    title?: string;
    user?: { name?: string; detail?: string; photo?: string } | null;
    accountLinks?: { label: string; href: string }[];
    onSignOut: () => void;
    /** The clinic, lab or shop this session works for. */
    workplace?: { name: string; detail?: string; onSwitch?: () => void } | null;
    actions?: ReactNode;
    banner?: ReactNode;
    /** Starts with the menu closed, for pages that need the width. */
    focus?: boolean;
    wide?: boolean;
    /** Where a notification of this type leads. */
    linkOf?: (type: string) => string | undefined;
    children: ReactNode;
}

const matches = (item: NavLink, path: string) => [item.href, ...(item.also ?? [])].some((h) => path === h || path.startsWith(`${h}/`));

export default function PortalShell({ portal, nav, path, title, user, accountLinks = [], onSignOut, workplace, actions, banner, focus = false, wide = false, linkOf, children }: Props) {
    const [drawer, setDrawer] = useState(false);
    const [closed, setClosed] = useState(focus);
    const links = nav.flatMap((g) => g.items);
    // The longest address wins, so /inventory/brands does not also mark /inventory.
    const current = links.filter((l) => matches(l, path)).sort((a, b) => b.href.length - a.href.length)[0];

    useEffect(() => setDrawer(false), [path]);
    useEffect(() => { if (!focus) setClosed(localStorage.getItem('ha_menu_closed') === '1'); }, [focus]);
    const toggle = () => setClosed((v) => { if (!focus) localStorage.setItem('ha_menu_closed', v ? '0' : '1'); return !v; });

    const menu = (
        <div className="flex h-full flex-col">
            <div className="flex h-16 shrink-0 items-center gap-3 px-5">
                <Mark />
                <div className="min-w-0 leading-tight">
                    <p className="font-semibold text-ink">Health Align</p>
                    <p className="text-xs text-muted">{portal}</p>
                </div>
                <button onClick={() => setDrawer(false)} aria-label="Close menu" className="ml-auto rounded-lg p-2 text-muted hover:bg-gray-100 lg:hidden"><X className="h-5 w-5" /></button>
            </div>
            {workplace && (
                <div className="mx-3 mb-2 rounded-lg bg-brand-50 px-3 py-2.5 text-sm">
                    <p className="truncate font-semibold text-ink">{workplace.name}</p>
                    {workplace.detail && <p className="truncate text-xs text-muted">{workplace.detail}</p>}
                    {workplace.onSwitch && <button onClick={workplace.onSwitch} className="mt-1 text-xs font-semibold text-brand-700 underline-offset-2 hover:underline">Switch chamber</button>}
                </div>
            )}
            <nav aria-label="Main" className="flex-1 space-y-5 overflow-y-auto px-3 py-3 [scrollbar-width:thin]">
                {nav.map((g, i) => (
                    <div key={g.title ?? i}>
                        {g.title && <p className="mb-1 px-3 text-xs text-muted">{g.title}</p>}
                        <ul className="space-y-0.5">
                            {g.items.map((item) => {
                                const on = item === current;
                                return (
                                    <li key={item.href}>
                                        <Link href={item.href} aria-current={on ? 'page' : undefined} onClick={() => setDrawer(false)}
                                            className={`flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm ${on ? 'bg-brand-600 font-semibold text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
                                            <item.icon className={`h-[18px] w-[18px] shrink-0 ${on ? '' : 'text-gray-400'}`} aria-hidden />
                                            <span className="truncate">{item.label}</span>
                                            {!!item.badge && <span className={`ml-auto min-w-6 rounded-full px-1.5 text-center text-xs font-semibold ${on ? 'bg-white text-brand-700' : 'bg-red-600 text-white'}`}>{item.badge}</span>}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>
        </div>
    );

    return (
        <div className="min-h-screen bg-page font-sans text-ink">
            <a href="#ha-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:p-3">Skip to content</a>
            {!closed && <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-white print:!hidden lg:block">{menu}</aside>}
            {drawer && (
                <div className="fixed inset-0 z-[70] print:hidden lg:hidden">
                    <button aria-label="Close menu" onClick={() => setDrawer(false)} className="absolute inset-0 bg-gray-950/40" />
                    <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl">{menu}</aside>
                </div>
            )}
            <div className={`flex min-h-screen flex-col ${closed ? '' : 'lg:pl-64 print:!pl-0'}`}>
                <header className="app-header sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-white px-3 print:hidden md:px-6">
                    <button onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-lg p-2.5 text-gray-600 hover:bg-gray-100 lg:hidden"><Menu className="h-5 w-5" /></button>
                    <button onClick={toggle} aria-label={closed ? 'Show menu' : 'Hide menu'} aria-expanded={!closed} className="hidden rounded-lg p-2.5 text-gray-600 hover:bg-gray-100 lg:block"><PanelLeft className="h-5 w-5" /></button>
                    <p className="min-w-0 flex-1 truncate px-1 font-semibold">{current?.label ?? title ?? portal}</p>
                    {actions}
                    <Notifications linkOf={linkOf} />
                    <Account user={user} links={accountLinks} onSignOut={onSignOut} />
                </header>
                {banner}
                <main id="ha-main" className="flex-1 px-4 py-6 md:px-8 md:py-8 print:p-0">
                    <div className={wide ? 'w-full' : 'mx-auto w-full max-w-7xl'}>{children}</div>
                </main>
            </div>
        </div>
    );
}

/** The cross of the app's appointment slip. */
export function Mark({ className = 'h-9 w-9' }: { className?: string }) {
    return (
        <svg viewBox="0 0 36 36" className={`shrink-0 ${className}`} aria-hidden>
            <path d="M8 0h20a8 8 0 0 1 8 8v6.500a3.500 3.500 0 0 0 0 7V28a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8v-6.500a3.500 3.500 0 0 0 0-7V8a8 8 0 0 1 8-8Z" fill="#0B6655" />
            <path d="M18 10v16M10 18h16" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" />
        </svg>
    );
}

/** Closes a popup on an outside click or Escape. */
function usePopup() {
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!open) return;
        const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('mousedown', away);
        document.addEventListener('keydown', esc);
        return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
    }, [open]);
    return { open, setOpen, box };
}

type Note = Record<string, any>;
const unread = (n: Note) => !['1', 'true'].includes(String(n.is_read));
const when = (v: unknown) => {
    const raw = String(v ?? '');
    const d = new Date(/^\d{4}-\d\d-\d\d[ T]\d\d:/.test(raw) && !/Z|[+-]\d\d:?\d\d$/.test(raw) ? `${raw.slice(0, 19).replace(' ', 'T')}Z` : raw);
    return Number.isNaN(d.getTime()) ? raw : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
};

function Notifications({ linkOf }: { linkOf?: (type: string) => string | undefined }) {
    const { open, setOpen, box } = usePopup();
    const [notes, setNotes] = useState<Note[] | null>(null);
    const [error, setError] = useState('');
    const load = useCallback(async () => {
        const r = await dataApi.read<Note>('notifications', 'ORDER BY id DESC LIMIT 30');
        if (r.err) setError(r.msg ?? 'Notifications could not be loaded.');
        else { setError(''); setNotes(r.data ?? []); }
    }, []);
    useEffect(() => {
        void load();
        const t = setInterval(() => { if (!document.hidden) void load(); }, 60_000);
        return () => clearInterval(t);
    }, [load]);
    const fresh = (notes ?? []).filter(unread);
    const readAll = async () => {
        const r = await dataApi.update('notifications', `id IN (${fresh.map((n) => n.id).join(',')})`, { is_read: 1 });
        if (r.err) setError(r.msg ?? 'Not saved.');
        else setNotes((all) => (all ?? []).map((n) => ({ ...n, is_read: 1 })));
    };
    return (
        <div ref={box} className="relative">
            <button onClick={() => { setOpen(!open); if (!open) void load(); }} aria-expanded={open} aria-label={fresh.length ? `Notifications, ${fresh.length} new` : 'Notifications'} className="relative rounded-lg p-2.5 text-gray-600 hover:bg-gray-100">
                <Bell className="h-5 w-5" />
                {fresh.length > 0 && <span className="absolute right-0.5 top-0.5 min-w-[18px] rounded-full bg-red-600 px-1 text-center text-[11px] font-semibold leading-[18px] text-white">{fresh.length}</span>}
            </button>
            {open && (
                <div className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-xl border border-line bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96">
                    <div className="flex items-center justify-between border-b border-line px-4 py-3">
                        <p className="font-semibold">Notifications</p>
                        {fresh.length > 0 && <button onClick={readAll} className="text-xs font-semibold text-brand-700 hover:underline">Mark all as read</button>}
                    </div>
                    {error && <p role="alert" className="px-4 py-3 text-sm text-red-600">{error}</p>}
                    <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto">
                        {notes?.map((n) => {
                            const href = linkOf?.(String(n.type ?? ''));
                            const body = (
                                <>
                                    <span className="flex items-start gap-2 text-sm font-semibold">{unread(n) && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-label="New" />}{n.title}</span>
                                    <span className="block text-sm text-gray-600">{n.message || n.body}</span>
                                    <span className="block text-xs text-muted">{when(n.created_at)}</span>
                                </>
                            );
                            return <li key={n.id}>{href ? <Link href={href} onClick={() => setOpen(false)} className="block px-4 py-3 hover:bg-gray-50">{body}</Link> : <div className="px-4 py-3">{body}</div>}</li>;
                        })}
                    </ul>
                    {!error && notes?.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted">No notifications yet.</p>}
                </div>
            )}
        </div>
    );
}

function Account({ user, links, onSignOut }: { user: Props['user']; links: { label: string; href: string }[]; onSignOut: () => void }) {
    const { open, setOpen, box } = usePopup();
    const name = user?.name?.trim() || 'Account';
    return (
        <div ref={box} className="relative">
            <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account" className="flex items-center gap-2.5 rounded-lg p-1.5 text-left hover:bg-gray-100">
                {user?.photo
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={user.photo} alt="" className="h-9 w-9 rounded-full object-cover" />
                    : <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">{name.replace(/^Dr\.?\s+/i, '').charAt(0).toUpperCase()}</span>}
                <span className="hidden max-w-44 leading-tight md:block">
                    <span className="block truncate text-sm font-semibold">{name}</span>
                    {user?.detail && <span className="block truncate text-xs capitalize text-muted">{user.detail}</span>}
                </span>
            </button>
            {open && (
                <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-line bg-white p-1.5 shadow-xl">
                    {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-gray-100">{l.label}</Link>)}
                    <button onClick={onSignOut} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />Sign out</button>
                </div>
            )}
        </div>
    );
}
