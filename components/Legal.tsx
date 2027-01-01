// Policy texts of the doctor, laboratory and pharmacy portals. The three have the same copy; change all three together.
// They say only what the system really does. Have a lawyer read them before going live.
import { SupportMail, SupportPhone } from '@/components/Support';

export type LegalDoc = 'privacy' | 'terms' | 'cookies' | 'safety' | 'refunds';
type Part = { title: string; text?: string; list?: string[] };

const COMPANY_LINE = 'Healthaligndia Private Limited (CIN U62011WB2025PTC278525), Registered Office: N.S. Colony, Raiganj, Dist U/D, North Dinajpur, West Bengal, India, 733134';

export function legalText(doc: LegalDoc, portal: 'Doctor' | 'Laboratory' | 'Pharmacy'): { title: string; intro: string; parts: Part[] } {
    const isDoctor = portal === 'Doctor', isLab = portal === 'Laboratory', you = portal.toLowerCase();
    const records = isDoctor
        ? 'patient names, phone numbers, age, complaints, examination notes, diagnoses, medicines, advised tests, prescriptions, and appointments'
        : isLab
            ? 'patient names, phone numbers, age, uploaded prescriptions, tests, results, reports, bills, staff, and agents'
            : 'customer names, phone numbers, bills, orders, uploaded prescriptions, stock, suppliers, and staff records';

    const docs: Record<LegalDoc, { title: string; intro: string; parts: Part[] }> = {
        privacy: {
            title: 'Privacy policy',
            intro: `This Privacy Policy explains how ${COMPANY_LINE}, operating the Health Align ${portal} portal, collects, uses, stores, shares, and protects personal, business, and clinical information in accordance with the Digital Personal Data Protection (DPDP) Act, 2023 and the Information Technology Act, 2000 in India.`,
            parts: [
                {
                    title: '1. Data Fiduciary and partner roles',
                    text: `Healthaligndia Private Limited acts as the Data Fiduciary for partner account data and platform operational data collected through the Health Align ${portal} portal. You remain independently responsible for complying with applicable medical, diagnostic, pharmacy, and data protection laws for records created or handled by your practice.`,
                },
                {
                    title: '2. Information we collect',
                    list: [
                        isDoctor
                            ? 'Identity and credential details: your name, verified phone number, email (if given), specialisation, qualifications, experience, medical registration number, photo, and verification documents.'
                            : isLab
                                ? 'Identity and facility details: your name, verified phone number, laboratory name, address, owner details, and the name and registration number of your pathologist.'
                                : 'Identity and licence details: your name, verified phone number, pharmacy name, address, owner details, drug licence, and GST numbers.',
                        isDoctor
                            ? 'Practice and settlement details: your chambers, visiting hours, consultation fees, online booking limits, signature for prescriptions, and bank account details for payouts.'
                            : isLab
                                ? 'Service and settlement details: your test catalogue, prices, timings, report settings, and bank account details for payouts.'
                                : 'Operational and settlement details: your inventory settings, order settings, and bank account details if you request online payouts.',
                        `Working records entered in the portal: ${records}.`,
                        'Technical and audit metadata: sign-in timestamps, session identifiers, device notification tokens, and administrative action logs kept for security and dispute resolution.',
                    ],
                },
                {
                    title: '3. How and why we use this information',
                    list: [
                        'To create, verify, and operate your portal account and connect it to the Health Align patient platform.',
                        isDoctor
                            ? 'To verify your medical registration before activating public listings or enabling access to patient records.'
                            : isLab
                                ? 'To verify your laboratory details, show your services to patients nearby, and route test bookings to your portal.'
                                : 'To verify your pharmacy details, show your shop to patients nearby, and route prescription orders to your portal.',
                        'To send OTP sign-in codes and operational alerts regarding bookings, orders, cancellations, reports, calls, and payouts.',
                        'To maintain wallet ledgers, process settlement payouts, prevent fraud, and comply with tax and statutory requirements.',
                        'To respond to support enquiries and investigate reported technical or security issues.',
                    ],
                },
                {
                    title: '4. Who can see your records',
                    list: [
                        `Account isolation: your ${you} account can access only records belonging to your verified account and assigned bookings.`,
                        `Patients: patients see their own bookings, ${isDoctor ? 'prescriptions, and your public profile (chambers, hours, fees, qualifications, and optional /@username page)' : isLab ? 'test requests, reports, and your public laboratory details' : 'orders, bills, and your public pharmacy details'}. Personal phone numbers of providers are hidden from public patient pages.`,
                        'Health Align staff: authorized personnel access records strictly to verify registrations, provide support, resolve payment disputes, or maintain platform security. Every admin action is written to the audit log.',
                        'Legal compliance: records may be disclosed when required by valid court order, government direction, or statutory law.',
                        'No sale of data: Health Align never sells partner business data or patient medical records.',
                    ],
                },
                {
                    title: '5. Service providers and processors',
                    text: 'We work with third-party infrastructure providers for cloud hosting, SMS and WhatsApp OTP/notification delivery, payment processing, maps and geocoding, and push notifications. Each receives only the minimum data necessary for its function.',
                },
                {
                    title: '6. Security safeguards',
                    text: 'Traffic between browsers, apps, and servers uses HTTPS/TLS encryption. Sessions rely on signed HTTP-only cookies. Server-side authorization enforces strict account boundaries on every request, API keys remain exclusively on the server, and administrative modifications are audit-logged.',
                },
                {
                    title: '7. Retention and archival',
                    text: 'We retain account and operational records while your account remains active. Medical, prescription, diagnostic, tax, payout, and audit records may be retained longer where required under Indian law or necessary to resolve active disputes.',
                },
                {
                    title: '8. Your rights under the DPDP Act, 2023',
                    list: [
                        'Review and correct most profile details directly inside your portal settings.',
                        'Request a summary of personal data processed about your account and with whom it has been shared.',
                        'Request correction or erasure of personal data no longer required, subject to statutory record-keeping laws.',
                        'Withdraw consent for optional processing, nominate a representative under the Act, or raise a privacy grievance with our support desk.',
                    ],
                },
                {
                    title: '9. Changes and grievance redressal',
                    text: 'Updates to this Privacy Policy are posted on this page with the revised date. To submit a privacy request or grievance, contact our Support / Grievance Desk below. Unresolved grievances may also be escalated to the Data Protection Board of India as notified by the Government of India.',
                },
            ],
        },
        terms: {
            title: 'Terms of service',
            intro: `These Terms of Service govern your registration and use of the Health Align ${portal} portal operated by ${COMPANY_LINE}. By registering or using this portal, you agree to be bound by these terms.`,
            parts: [
                {
                    title: '1. Platform role and independent status',
                    text: `Health Align provides digital booking, workflow, and record-management software connecting independent doctors, laboratories, pharmacies, and patients. You operate as an independent professional or business, not as an employee, agent, partner, or representative of Healthaligndia Private Limited.`,
                },
                {
                    title: '2. Eligibility, verification, and account security',
                    list: [
                        isDoctor
                            ? 'You must hold valid registration to practise medicine in India and provide truthful qualifications, registration numbers, and chamber details.'
                            : isLab
                                ? 'You must hold all valid licences and registrations required to operate a diagnostic laboratory and accurately declare your supervising pathologist.'
                                : 'You must hold all valid drug licences, registrations, and tax numbers required to dispense medicines lawfully.',
                        isDoctor
                            ? 'Access to patient records and public listing is activated only after administrative review and approval of your registration details.'
                            : 'Public listing and patient order routing activate only after administrative verification and approval.',
                        'Keep your phone and one-time sign-in codes (OTP) confidential. Health Align staff will never ask for your OTP.',
                        'Grant staff logins only to authorized personnel working under your supervision, and notify us immediately if unauthorized access is suspected.',
                    ],
                },
                {
                    title: isDoctor ? '3. Clinical responsibility and telemedicine' : isLab ? '3. Diagnostic accuracy and reports' : '3. Dispensing and billing responsibility',
                    text: isDoctor
                        ? 'You are solely responsible for every clinical examination, diagnosis, prescription, medicine, dosage, test advice, and follow-up instruction you issue (in chamber or by video call). Health Align software facilitates documentation and scheduling; it does not verify clinical judgment or replace medical training. Video consultations must follow applicable Telemedicine Practice Guidelines in India.'
                        : isLab
                            ? 'You are solely responsible for sample collection, chain of custody, testing methodology, equipment calibration, reference ranges, quality control, and every published report signed by your pathologist. Automatic high/low flags are purely numeric comparisons and do not constitute medical interpretation.'
                            : 'You are solely responsible for verifying prescriptions before dispensing, complying with Schedule H/H1/X and all applicable drug laws, ensuring medicine authenticity and expiry dates, and accurate GST/pricing on bills issued to customers.',
                },
                {
                    title: '4. Bookings, pricing, wallets, and settlements',
                    list: [
                        isDoctor
                            ? 'You set your chamber schedules, online booking limits, and consultation fees. Patients must be charged transparently according to the displayed fee.'
                            : 'Prices, discounts, delivery or home collection availability, and turnaround estimates must be kept accurate and honoured for accepted requests.',
                        'Money collected online is tracked in your Health Align wallet ledger with transaction references. Applicable fees, cancellations, refunds, and locked settlement holds follow Health Align’s documented settlement and refund rules.',
                        'Health Align may hold or review disputed, reversed, or uncompleted visit/order amounts before releasing funds to a bank account.',
                        isDoctor
                            ? 'Fees collected directly in cash at the chamber are your or the chamber’s responsibility to record and refund when applicable.'
                            : 'Direct counter payments collected outside the platform are settled and refunded directly by your business.',
                    ],
                },
                {
                    title: '5. Confidentiality and patient data handling',
                    text: `Patient records accessible in this portal must be used strictly for ${isDoctor ? 'providing medical care to your patients' : isLab ? 'performing requested diagnostic services and issuing reports' : 'verifying prescriptions and fulfilling customer orders'}. You must not export, share, sell, publicly display, or contact patients for unrelated marketing without lawful consent.`,
                },
                {
                    title: '6. Records, backups, and professional retention',
                    text: 'The clinical and business records you enter remain yours. While we take reasonable steps to keep the portal reliable, service may occasionally pause for maintenance or outages outside our control. You remain responsible for retaining copies of mandatory statutory registers, prescriptions, lab logs, or tax invoices required by your regulator.',
                },
                {
                    title: '7. Prohibited conduct and fair use',
                    list: [
                        'Do not attempt to access another account’s records, probe vulnerabilities, scrape data, or interfere with platform infrastructure.',
                        'Do not create fake bookings, manipulate reviews, misrepresent credentials, or engage in unlawful billing or dispensing.',
                        'Do not request or share patient contact details outside legitimate care delivery in breach of platform privacy rules.',
                    ],
                },
                {
                    title: '8. Intellectual property',
                    text: 'The Health Align brand, logo, portal interface, software code, and platform documentation remain the property of Healthaligndia Private Limited or its licensors. You receive a limited, revocable, non-transferable right to use the portal for your authorized practice or business.',
                },
                {
                    title: '9. Limitation of liability and indemnity',
                    text: 'To the fullest extent permitted by Indian law, Healthaligndia Private Limited is not liable for clinical outcomes, diagnostic errors, dispensing errors, regulatory penalties imposed on your practice, loss of profit, or indirect damages arising from your independent services. You agree to indemnify Healthaligndia Private Limited against third-party claims arising from breach of these terms, inaccurate credentials, or unlawful professional conduct.',
                },
                {
                    title: '10. Suspension, termination, and changes',
                    text: 'We may suspend, restrict, or terminate portal access if credentials expire or fail verification, if fraud or misconduct is detected, or if these terms are violated. You may request account closure at any time after settling pending bookings and balances. Updated terms are published on this page with the revised date.',
                },
                {
                    title: '11. Governing law and jurisdiction',
                    text: 'These Terms of Service are governed by the laws of India. Any dispute arising out of or relating to the portal is subject to the exclusive jurisdiction of the competent courts in West Bengal, India.',
                },
            ],
        },
        cookies: {
            title: 'Cookie policy',
            intro: 'The portal uses only what it needs to keep you signed in and remember your work. There are no advertising cookies.',
            parts: [
                { title: 'Sign-in cookie', text: 'One cookie keeps you signed in for up to 30 days. Page scripts cannot read it. It is removed when you sign out.' },
                { title: 'Kept in your browser', list: [isDoctor ? 'Your profile and the chamber you chose, so pages open faster.' : 'Your profile, so pages open faster.', isDoctor ? 'Unfinished prescriptions, so you do not lose them if the page closes.' : 'Small choices, such as whether the menu is open.'] },
                { title: 'How to remove them', text: 'Sign out, or clear the data of this site in your browser settings. You then have to sign in again. On a shared computer, always sign out.' },
            ],
        },
        safety: {
            title: 'Data safety',
            intro: `How the Health Align ${portal} portal protects the records you keep in it.`,
            parts: [
                { title: 'Signing in', text: 'You sign in with a code sent to your phone. Codes expire, work once, and are blocked after repeated wrong tries.' },
                { title: 'Separate accounts', text: `Every request is checked on our server. A ${you} account can reach only its own records, even if someone changes the address in the browser.` },
                { title: 'Keys stay on the server', text: 'Your browser never receives the keys of our database or payment provider.' },
                { title: 'What you can do', list: ['Use a screen lock on your phone and computer.', 'Sign out on shared computers.', 'Never read a sign-in code to anyone. We do not ask for it.'] },
                { title: 'Report a problem', text: 'If you think someone has seen records they should not, call or write to us at once. The number and address are at the end of this page.' },
            ],
        },
        refunds: {
            title: 'Refunds and cancellation',
            intro: 'Doctors do not pay a subscription for this portal, so there is no plan to cancel. This page is about consultation fees that patients pay online.',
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
            <p className="mt-2 text-sm text-muted">Last changed on 1 January 2027</p>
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
