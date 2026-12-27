// How people reach Health Align in each country. An admin sets it in the admin panel; these are the values before that.
// Edit this file in portal_ui/ and run portal_ui/sync.sh.
export interface Support { country: string; phone: string; tel: string; email: string; address: string; hours: string; /** The public emergency number of the country, or empty. */ emergency: string }
export type SupportFields = Omit<Support, 'country' | 'tel'>;

const HOME: SupportFields = { phone: '+91 81019 79855', email: 'support@healthalign.in', address: 'N.S. Colony, Raiganj, Uttar Dinajpur, West Bengal 733134', hours: '8 am to 8 pm, every day', emergency: '108' };
export const SUPPORT_START: Record<string, Partial<SupportFields>> = { IN: HOME, BD: { emergency: '999' }, NP: { emergency: '102' } };

export const telOf = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
/** What is not set for a country comes from India, but never the emergency number, which would be wrong there. */
export function supportOf(country: string, rows: Record<string, Partial<SupportFields>> = {}): Support {
    const home = { ...HOME, ...rows.IN }, own: Partial<SupportFields> = rows[country] ?? SUPPORT_START[country] ?? {};
    // The hours belong to the phone number.
    const phone = own.phone || home.phone;
    return { country, phone, tel: telOf(phone), email: own.email || home.email, address: own.address || home.address, hours: own.phone ? own.hours || '' : home.hours, emergency: own.emergency ?? '' };
}
