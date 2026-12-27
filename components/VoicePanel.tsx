'use client';
// What a partner writes about the portal, for its public pages. The three portals have the same copy; change all three together.
import { useEffect, useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { Btn, Panel } from '@/components/kit';
import { haApi } from '@/lib/haClient';

interface Mine { approved: boolean; rating: number; comment: string; state: '' | 'waiting' | 'shown' | 'hidden' }
const STATE = { '': '', waiting: 'Health Align is reading it. It appears after approval.', shown: 'It is on the public page now. A change is read again before it appears.', hidden: 'It is not shown. You can change it and send it again.' };

export default function VoicePanel({ className }: { className?: string }) {
    const [mine, setMine] = useState<Mine | null>(null), [rating, setRating] = useState(0), [text, setText] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
    const take = (m: Mine) => { setMine(m); setRating(m.rating); setText(m.comment); };
    useEffect(() => { void haApi<Mine>('voice/mine').then((r) => { if (r.data) take(r.data); }); }, []);
    if (!mine?.approved) return null;
    const save = async (e: FormEvent) => {
        e.preventDefault(); setBusy(true); setError('');
        const r = await haApi<Mine>('voice/save', { rating, comment: text });
        if (r.err || !r.data) setError(r.msg || 'This was not saved.'); else take(r.data);
        setBusy(false);
    };
    return (
        <Panel title="Your experience with Health Align" className={className}>
            <form onSubmit={save} className="p-5">
                <p className="text-sm text-muted">What changed in your work, and what should be better? We may show your words on this portal&apos;s public pages with your name and town.</p>
                <fieldset className="mt-4"><legend className="mb-1.5 text-sm font-semibold">Stars</legend><div className="flex">{[1, 2, 3, 4, 5].map((n) => (
                    <label key={n} className="cursor-pointer rounded p-1 focus-within:outline focus-within:outline-2 focus-within:outline-brand-600"><input type="radio" name="voice-stars" required checked={rating === n} onChange={() => setRating(n)} className="sr-only" /><span className="sr-only">{n} of 5</span><Star aria-hidden className={`h-7 w-7 ${n <= rating ? 'fill-amber-500 text-amber-500' : 'text-gray-300'}`} /></label>
                ))}</div></fieldset>
                <label className="mt-4 block"><span className="mb-1.5 block text-sm font-semibold">Your words</span><textarea rows={4} required minLength={20} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} className="ha-input" /></label>
                {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-muted">{STATE[mine.state]}</p><Btn type="submit" busy={busy}>{mine.state ? 'Send again' : 'Send'}</Btn></div>
            </form>
        </Panel>
    );
}
