'use client';
// Shared by the doctor, laboratory and pharmacy portals. Edit it in portal_ui/ and run portal_ui/sync.sh.
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Globe, Phone } from 'lucide-react';
import { Mark } from '@/components/PortalShell';
import { SupportMail, SupportPhone } from '@/components/Support';
import { haApi, registerAccount, sendOtp, verifyOtp, type ApiResult, type Module } from '@/lib/haClient';

/** The website for patients. */
const WEBSITE = process.env.NEXT_PUBLIC_WEBSITE_URL || 'https://healthalign.in';

interface Props {
    portal: string;
    module: Module;
    heading: string;
    /** What happens in this portal, in the order it happens. */
    steps: { title: string; text: string }[];
    /** Asked once, after the phone is verified and there is no account yet. */
    signUp: { name: string; label: string; options?: string[]; optional?: boolean; type?: string }[];
    signUpTitle: string;
    password?: boolean;
    onDone: (user: any) => void;
}

/** One screen for signing in and signing up with a phone code. */
export default function SignIn({ portal, module, heading, steps, signUp, signUpTitle, password = false, onDone }: Props) {
    const [step, setStep] = useState<'phone' | 'code' | 'details' | 'password'>('phone');
    const [phone, setPhone] = useState(''), [code, setCode] = useState(''), [token, setToken] = useState('');
    const [wait, setWait] = useState(0), [busy, setBusy] = useState(false), [error, setError] = useState('');

    useEffect(() => {
        if (!wait) return;
        const t = setTimeout(() => setWait(wait - 1), 1000);
        return () => clearTimeout(t);
    }, [wait]);

    const good = <T,>(r: ApiResult<T>) => { if (r.err) throw new Error(r.msg || 'Please try again.'); return r; };
    const run = async (work: () => Promise<void>) => {
        setBusy(true); setError('');
        try { await work(); } catch (e) { setError((e as Error).message || 'Please try again.'); }
        setBusy(false);
    };
    const send = () => run(async () => { good(await sendOtp(phone, module)); setCode(''); setWait(30); setStep('code'); });
    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        if (step === 'phone') return void send();
        void run(async () => {
            if (step === 'code') {
                const { data } = good(await verifyOtp(phone, module, code));
                if (data?.token) onDone(data.user);
                else { setToken(data?.signup_token ?? ''); setStep('details'); }
            } else {
                const { data } = good(step === 'details' ? await registerAccount(token, form) : await haApi('auth/password', { module, ...form }));
                onDone(data?.user);
            }
        });
    };

    const go = (s: typeof step) => { setError(''); setStep(s); };
    const title = { phone: 'Let’s start', code: 'Enter the code', details: signUpTitle, password: 'Use your password' }[step];
    const about = { phone: 'Enter your mobile number. It is the same for a new account and for one you already have.', code: `We sent a 6-digit code to +91 ${phone}.`, details: 'Your phone is verified. This is asked only once.', password: 'Use the password you set in Settings.' }[step];

    return (
        <div className="grid min-h-screen bg-white font-sans text-ink lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <aside className="hidden flex-col justify-between bg-brand-700 p-12 text-white lg:flex xl:p-16">
                <Link href="/" className="flex items-center gap-3"><span className="rounded-[9px] ring-1 ring-white/40"><Mark /></span><span className="text-lg font-semibold">Health Align {portal}</span></Link>
                <div className="max-w-md">
                    <p className="text-4xl font-semibold">{heading}</p>
                    <ol className="mt-10 space-y-6">
                        {steps.map((s, i) => (
                            <li key={s.title} className="flex gap-4">
                                <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/40 text-sm font-semibold">{i + 1}</span>
                                <span><span className="block font-semibold">{s.title}</span><span className="block text-sm text-brand-100">{s.text}</span></span>
                            </li>
                        ))}
                    </ol>
                </div>
                <p className="text-sm text-brand-100">Help: <SupportPhone className="underline underline-offset-2" /> or <SupportMail className="underline underline-offset-2" /></p>
            </aside>
            <main className="flex flex-col px-6 py-8 sm:px-12">
                <Link href="/" className="flex items-center gap-3 lg:invisible"><Mark /><span className="font-semibold">Health Align {portal}</span></Link>
                <form key={step} onSubmit={submit} className="m-auto w-full max-w-sm py-10">
                    <h1 className="text-3xl font-semibold">{title}</h1>
                    <p className="mt-2 text-sm text-muted">{about}</p>
                    <div className="mt-8 space-y-5">
                        {step === 'phone' && (
                            <Labelled text="Mobile number">
                                <span className="flex"><span className="grid place-items-center rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 px-3 text-muted">+91</span>
                                    <input autoFocus required type="tel" autoComplete="tel-national" pattern="[0-9]{10}" title="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(-10))} className="ha-input !min-h-12 !rounded-l-none !text-lg tabular-nums" /></span>
                            </Labelled>
                        )}
                        {step === 'code' && (
                            <Labelled text="6-digit code">
                                <input autoFocus required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" title="6-digit code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} className="ha-input !min-h-14 text-center !text-2xl tabular-nums [letter-spacing:0.4em]" />
                            </Labelled>
                        )}
                        {step === 'details' && signUp.map((f, i) => (
                            <Labelled key={f.name} text={f.optional ? `${f.label} (optional)` : f.label}>
                                <input autoFocus={i === 0} name={f.name} type={f.type ?? 'text'} required={!f.optional} list={f.options && `list-${f.name}`} className="ha-input !min-h-12" />
                                {f.options && <datalist id={`list-${f.name}`}>{f.options.map((o) => <option key={o} value={o} />)}</datalist>}
                            </Labelled>
                        ))}
                        {step === 'password' && (
                            <>
                                <Labelled text="Email or mobile number"><input autoFocus name="identifier" required autoComplete="username" className="ha-input !min-h-12" /></Labelled>
                                <Labelled text="Password"><input name="password" type="password" required autoComplete="current-password" className="ha-input !min-h-12" /></Labelled>
                            </>
                        )}
                    </div>
                    {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
                    <button type="submit" disabled={busy} className="ha-btn ha-btn-primary mt-6 w-full !min-h-12 !text-base">{busy ? 'Please wait…' : { phone: 'Send code', code: 'Continue', details: 'Open my account', password: 'Continue' }[step]}</button>
                    <div className="mt-4 flex justify-between text-sm font-semibold text-brand-700">
                        {step === 'phone' && password && <button type="button" onClick={() => go('password')} className="hover:underline">Use a password instead</button>}
                        {step === 'password' && <button type="button" onClick={() => go('phone')} className="hover:underline">Use a phone code instead</button>}
                        {step === 'code' && (
                            <>
                                <button type="button" onClick={() => go('phone')} className="hover:underline">Change number</button>
                                <button type="button" disabled={wait > 0 || busy} onClick={send} className="hover:underline disabled:font-normal disabled:text-muted disabled:no-underline">{wait > 0 ? `Send again in ${wait}s` : 'Send again'}</button>
                            </>
                        )}
                    </div>
                    <p className="mt-6 border-t border-line pt-5 text-center"><a href={WEBSITE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"><Globe aria-hidden className="h-4 w-4" />Visit website<span className="sr-only"> (opens in a new tab)</span></a></p>
                </form>
                <SupportPhone bare label="Call Health Align support" className="fixed bottom-6 right-6 z-30 flex min-h-12 items-center gap-2 rounded-full bg-brand-600 px-5 font-semibold text-white shadow-lg ring-2 ring-white hover:bg-brand-700"><Phone aria-hidden className="h-5 w-5" /><span>Help</span></SupportPhone>
            </main>
        </div>
    );
}

const Labelled = ({ text, children }: { text: string; children: React.ReactNode }) => <label className="block"><span className="mb-1.5 block text-sm font-semibold">{text}</span>{children}</label>;
