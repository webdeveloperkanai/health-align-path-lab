'use client';
// Links to Health Align's own phone and email. No other phone number is shown to patients. Edit it in portal_ui/ and run portal_ui/sync.sh.
import type { ReactNode } from 'react';
import { telOf } from '@/lib/support';
import { useSupport } from '@/lib/useSupport';

/** `children` stand before the number, or replace it with `bare`. */
export function SupportPhone({ className, children, bare, label }: { className?: string; children?: ReactNode; bare?: boolean; label?: string }) {
    const s = useSupport();
    return <a href={s.tel} aria-label={label} className={className}>{children}{!bare && s.phone}</a>;
}
export function SupportMail({ className, children, subject }: { className?: string; children?: ReactNode; subject?: string }) {
    const s = useSupport();
    return <a href={`mailto:${s.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`} className={className}>{children ?? s.email}</a>;
}
/** One detail as plain text. */
export function SupportText({ show, before = '', after = '' }: { show: 'phone' | 'email' | 'address' | 'hours' | 'emergency'; before?: string; after?: string }) {
    const v = useSupport()[show];
    return v ? <>{before}{v}{after}</> : null;
}
/** The emergency number of the country, when one is set. */
export function EmergencyCall({ className }: { className?: string }) {
    const { emergency } = useSupport();
    return emergency ? <a href={telOf(emergency)} className={className}>Call {emergency}</a> : null;
}
