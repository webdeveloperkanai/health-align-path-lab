// Policy texts of the doctor, laboratory and pharmacy portals. The three have the same copy; change all three together.
// They say only what the system really does. Have a lawyer read them before going live.
import { SupportMail, SupportPhone } from '@/components/Support';

export type LegalDoc = 'privacy' | 'terms' | 'cookies' | 'safety' | 'refunds';
type Part = { title: string; text?: string; list?: string[] };

export function legalText(doc: LegalDoc, portal: 'Doctor' | 'Laboratory' | 'Pharmacy'): { title: string; intro: string; parts: Part[] } {
    const isDoctor = portal === 'Doctor', isLab = portal === 'Laboratory', you = portal.toLowerCase();
    const records = isDoctor ? 'patient names, phone numbers, age, complaints, examination notes, diagnoses, medicines, tests and appointments' : isLab ? 'patient names, phone numbers, age, prescriptions, tests, results, reports, bills, staff and agents' : 'customer names, phone numbers, bills, orders, uploaded prescriptions, stock, suppliers and staff records';
    const docs: Record<LegalDoc, { title: string; intro: string; parts: Part[] }> = {
        privacy: {
            title: 'Privacy policy', intro: `This page explains which information the Health Align ${portal} portal keeps, why, and who can see it.`,
            parts: [
                { title: 'What you give us', list: [isDoctor ? 'Your name, phone number, specialisation, qualifications, registration number and photo.' : isLab ? 'Your name, phone number, laboratory name, address and the name and registration number of your pathologist.' : 'Your name, phone number, pharmacy name, address, licence and GST numbers.', isDoctor ? 'Your chambers, visiting hours, fees, signature and bank details for payouts.' : isLab ? 'Your tests, prices, settings and bank details for payouts.' : 'Your settings and, if you add them, bank details.', `The records you enter while working: ${records}.`] },
                { title: 'What we use it for', list: ['To run the portal and the Health Align patient app.', isDoctor ? 'To check that a new account belongs to a registered doctor.' : isLab ? 'To show your laboratory to patients nearby and pass their requests to you.' : 'To show your pharmacy to patients nearby and pass their orders to you.', 'To send sign-in codes and messages about bookings, orders and payments.', 'To answer you when you contact us.'] },
                { title: 'Who can see it', text: `Your account sees only the records that belong to it. Patients see their own bookings, ${isDoctor ? 'prescriptions and your public profile' : isLab ? 'requests and reports, and your public laboratory details' : 'orders and your public pharmacy details'}. Health Align staff look at records only to give support, check accounts or solve a problem. We do not sell information.` },
                { title: 'Companies that help us run the service', text: 'We use providers for SMS and WhatsApp messages, online payment, maps and hosting. Each gets only what it needs for its part, for example a phone number to deliver a code.' },
                { title: 'How long we keep it', text: 'We keep records while your account is open. Medical and billing records may have to be kept longer where the law asks for it.' },
                { title: 'Your choices', text: 'You can correct most details in the portal. To get a copy, correct something you cannot change, or close your account, write to us. The address is at the end of this page.' },
            ],
        },
        terms: {
            title: 'Terms of service', intro: `These terms apply when you use the Health Align ${portal} portal.`,
            parts: [
                { title: 'Your account', list: [isDoctor ? 'You must be registered to practise medicine in India, and the details you give must be true.' : isLab ? 'You must hold the registrations a laboratory needs, and the details you give must be true.' : 'You must hold the licences needed to sell medicines, and the details you give must be true.', 'Keep your phone and sign-in codes to yourself. Tell us at once if someone else has used your account.', isDoctor ? 'Patient data opens after we have checked your registration.' : 'Give staff access only to people who work for you.'] },
                { title: isDoctor ? 'Your medical decisions' : isLab ? 'Your results' : 'Selling medicines', text: isDoctor ? 'You are responsible for the diagnosis, medicines, doses and advice in every prescription. The portal helps you write and keep them. It does not check whether a treatment is right.' : isLab ? 'You are responsible for the sample, the method, the normal ranges and every result in a report. The mark for a high or low value only compares two numbers. It does not replace your pathologist.' : 'You are responsible for checking prescriptions, selling only what the law allows, and the prices, tax and expiry dates on your bills.' },
                { title: 'Your records', text: `The records you enter remain yours. You must have the right to enter them and use them only for ${isDoctor ? 'treating your patients' : isLab ? 'running your laboratory' : 'running your pharmacy'}.` },
                { title: 'Fair use', text: 'Do not try to reach records of others, disturb the service, or use it for anything unlawful. We can pause or close an account that does.' },
                { title: 'The service', text: 'We work to keep the portal available, but it can be interrupted for maintenance or faults outside our control. Keep the printed or legal records your profession requires.' },
                { title: 'Changes', text: 'If these terms change, the new version appears on this page with its date.' },
            ],
        },
        cookies: {
            title: 'Cookie policy', intro: 'The portal uses only what it needs to keep you signed in and remember your work. There are no advertising cookies.',
            parts: [
                { title: 'Sign-in cookie', text: 'One cookie keeps you signed in for up to 30 days. Page scripts cannot read it. It is removed when you sign out.' },
                { title: 'Kept in your browser', list: [isDoctor ? 'Your profile and the chamber you chose, so pages open faster.' : 'Your profile, so pages open faster.', isDoctor ? 'Unfinished prescriptions, so you do not lose them if the page closes.' : 'Small choices, such as whether the menu is open.'] },
                { title: 'How to remove them', text: 'Sign out, or clear the data of this site in your browser settings. You then have to sign in again. On a shared computer, always sign out.' },
            ],
        },
        safety: {
            title: 'Data safety', intro: `How the Health Align ${portal} portal protects the records you keep in it.`,
            parts: [
                { title: 'Signing in', text: 'You sign in with a code sent to your phone. Codes expire, work once, and are blocked after repeated wrong tries.' },
                { title: 'Separate accounts', text: `Every request is checked on our server. A ${you} account can reach only its own records, even if someone changes the address in the browser.` },
                { title: 'Keys stay on the server', text: 'Your browser never receives the keys of our database or payment provider.' },
                { title: 'What you can do', list: ['Use a screen lock on your phone and computer.', 'Sign out on shared computers.', 'Never read a sign-in code to anyone. We do not ask for it.'] },
                { title: 'Report a problem', text: 'If you think someone has seen records they should not, call or write to us at once. The number and address are at the end of this page.' },
            ],
        },
        refunds: {
            title: 'Refunds and cancellation', intro: 'Doctors do not pay a subscription for this portal, so there is no plan to cancel. This page is about consultation fees that patients pay online.',
            parts: [
                { title: 'When you cancel', text: 'The consultation fee that was paid online, and the Tatkal charge, go back to the patient\'s Health Align wallet on their own.' },
                { title: 'When the patient cancels', text: 'A patient can cancel until the visit starts. The consultation fee that was paid online goes back to their wallet, without the Tatkal charge. A booking fee alone is not returned.' },
                { title: 'Fees paid at the chamber', text: 'You or the chamber collect and return these. They are not part of your payouts.' },
            ],
        },
    };
    return docs[doc];
}

export default function Legal({ doc, portal }: { doc: LegalDoc; portal: 'Doctor' | 'Laboratory' | 'Pharmacy' }) {
    const { title, intro, parts } = legalText(doc, portal);
    return (
        <article className="mx-auto w-full max-w-3xl px-5 py-14 md:py-20">
            <h1 className="text-4xl font-semibold">{title}</h1>
            <p className="mt-2 text-sm text-muted">Last changed on 27 December 2026</p>
            <p className="mt-6 text-lg text-gray-600">{intro}</p>
            {parts.map((p) => (
                <section key={p.title} className="mt-10">
                    <h2 className="text-2xl font-semibold">{p.title}</h2>
                    {p.text && <p className="mt-2 text-gray-700">{p.text}</p>}
                    {p.list && <ul className="mt-2 list-disc space-y-1.5 pl-5 text-gray-700">{p.list.map((l) => <li key={l}>{l}</li>)}</ul>}
                </section>
            ))}
            <p className="mt-12 border-t border-line pt-6 text-gray-700">Questions? Call <SupportPhone className="font-semibold text-brand-700 hover:underline" /> or write to <SupportMail className="font-semibold text-brand-700 hover:underline" />.</p>
        </article>
    );
}
