import { useLiveEvents } from '@/lib/liveEvents';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Activity, Banknote, CheckCircle, ClipboardList, Clock, FileText, FlaskConical, HandCoins, LayoutDashboard, Package, Settings, Stethoscope, UserCog, Users, UsersRound, Wallet } from 'lucide-react';
import PortalShell, { type NavGroup } from '@/components/PortalShell';
import { signOut } from '@/lib/haClient';
import { apiService } from '@/lib/ApiService';

export default function LabLayout({ children, fullWidth = false }: { children: ReactNode; fullWidth?: boolean }) {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [lab, setLab] = useState<any>(null);
    const [waiting, setWaiting] = useState(0);

    useEffect(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('lab_user') || 'null');
            if (!stored) { router.replace('/login'); return; }
            setUser(stored);
            if (stored.lab_id) void apiService.read('labs', `id = ${Number(stored.lab_id)}`).then((r) => setLab(r.data?.[0] ?? null));
        } catch { router.replace('/login'); }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // New prescriptions waiting for a call, shown beside the menu entry.
    const count = useCallback(() => { void apiService.read('lab_requests', "status = 'awaiting_call'").then((r) => { if (!r.err) setWaiting(r.data?.length ?? 0); }); }, []);
    useEffect(() => { count(); }, [count]);
    useLiveEvents('lab_requests', count);

    const nav: NavGroup[] = [
        { items: [
            { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
            { label: 'New prescriptions', href: '/requests/prescriptions', icon: FileText, badge: waiting },
            { label: 'Patients', href: '/patients', icon: Users },
        ] },
        { title: 'Test requests', items: [
            { label: 'All requests', href: '/requests/all', icon: ClipboardList, also: ['/requests/new'] },
            { label: 'Samples to collect', href: '/requests/pending', icon: Clock },
            { label: 'Samples collected', href: '/requests/collected', icon: Package },
            { label: 'In processing', href: '/requests/processing', icon: Activity, also: ['/requests/generate'] },
            { label: 'Completed reports', href: '/requests/completed', icon: CheckCircle, also: ['/reports'] },
        ] },
        { title: 'Money', items: [
            { label: 'Transactions', href: '/revenue', icon: Banknote },
            { label: 'Wallet', href: '/wallet', icon: Wallet },
            { label: 'Agent payouts', href: '/agents/payouts/history', icon: HandCoins },
            { label: 'Referring doctors', href: '/doctors', icon: Stethoscope },
        ] },
        { title: 'Laboratory', items: [
            { label: 'Test catalogue', href: '/tests', icon: FlaskConical },
            { label: 'Agents', href: '/agents', icon: UsersRound },
            { label: 'Staff', href: '/staff', icon: UserCog },
            { label: 'Settings', href: '/settings', icon: Settings },
        ] },
    ];

    return (
        <>
            <Head>
                <title>Health Align Laboratory</title>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <PortalShell
                portal="Laboratory"
                nav={nav}
                path={router.pathname}
                user={user && { name: user.name, detail: user.role || 'Staff' }}
                workplace={lab && { name: lab.name, detail: lab.city || lab.address }}
                accountLinks={[{ label: 'Laboratory settings', href: '/settings' }]}
                wide={fullWidth}
                linkOf={(type) => (/prescription|lab|request/i.test(type) ? '/requests/prescriptions' : undefined)}
                onSignOut={() => { localStorage.removeItem('lab_user'); signOut().finally(() => { window.location.href = '/login'; }); }}
            >
                {children}
            </PortalShell>
        </>
    );
}
