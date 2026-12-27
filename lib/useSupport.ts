'use client';
// The support details of the visitor's country, as set in the admin panel. The website has its own version of this file.
import { useEffect, useState } from 'react';
import { haApi } from '@/lib/haClient';
import { supportOf, type Support } from '@/lib/support';

let known: Promise<Support | null> | null = null;
const ask = () => haApi<Support>('support').then((r) => r.data ?? null);
export function useSupport(): Support {
    const [s, set] = useState<Support>(() => supportOf('IN'));
    useEffect(() => {
        let on = true;
        known ??= ask();
        void known.then((r) => { if (r) { if (on) set(r); } else known = null; });
        return () => { on = false; };
    }, []);
    return s;
}
