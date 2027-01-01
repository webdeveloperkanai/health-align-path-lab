// How people reach Health Align in each country. An admin sets it in the admin panel; these are the values before that.
// Edit this file in portal_ui/ and run portal_ui/sync.sh.
export interface Support { country: string; phone: string; tel: string; email: string; address: string; hours: string; /** The public emergency number of the country, or empty. */ emergency: string }
export type SupportFields = Omit<Support, 'country' | 'tel'>;

const HOME: SupportFields = { phone: '+91 81019 79855', email: 'support@healthalign.in', address: 'N.S. Colony, Raiganj, Uttar Dinajpur, West Bengal 733134', hours: '6 am to 11 pm, every day', emergency: '108' };
export const SUPPORT_START: Record<string, Partial<SupportFields>> = { IN: HOME, BD: { emergency: '999' }, NP: { emergency: '102' } };

/** Our own entry on Google Maps ("Health Align", Raiganj). It belongs to the address above. */
export const OFFICE = { lat: 25.6058602, lng: 88.1195726, link: 'https://maps.app.goo.gl/uWstscVuV13Pfiqt7', cid: '5363030559303904247' };
/** The office on the map: our entry, or a search when an admin has set another address. */
export function officeMap(address: string): { embed: string; open: string; directions: string } {
    const q = encodeURIComponent(address), at = `${OFFICE.lat},${OFFICE.lng}`;
    return address === HOME.address
        ? { embed: `https://www.google.com/maps?cid=${OFFICE.cid}&z=16&output=embed`, open: OFFICE.link, directions: `https://www.google.com/maps/dir/?api=1&destination=${at}` }
        : { embed: `https://www.google.com/maps?q=${q}&z=15&output=embed`, open: `https://www.google.com/maps/search/?api=1&query=${q}`, directions: `https://www.google.com/maps/dir/?api=1&destination=${q}` };
}

export const telOf = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
/** What is not set for a country comes from India, but never the emergency number, which would be wrong there. */
export function supportOf(country: string, rows: Record<string, Partial<SupportFields>> = {}): Support {
    const home = { ...HOME, ...rows.IN }, own: Partial<SupportFields> = rows[country] ?? SUPPORT_START[country] ?? {};
    // The hours belong to the phone number.
    const phone = own.phone || home.phone;
    return { country, phone, tel: telOf(phone), email: own.email || home.email, address: own.address || home.address, hours: own.phone ? own.hours || '' : home.hours, emergency: own.emergency ?? '' };
}
