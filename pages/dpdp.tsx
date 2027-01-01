import FrontLayout from '@/components/FrontLayout';
import { SupportMail, SupportPhone } from '@/components/Support';

export default function DpdpPage() {
    return (
        <FrontLayout
            title="DPDP Act, 2023 Compliance"
            description="Digital Personal Data Protection (DPDP) Act, 2023 notice for Healthaligndia Private Limited (Health Align Laboratory): consent, data rights, retention, security, and grievance redressal."
        >
            <article className="bg-white">
                <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
                    <h1 className="text-4xl font-semibold">DPDP Act, 2023 compliance</h1>
                    <p className="mt-2 text-sm text-muted">Last updated: 1 January 2027</p>
                    <p className="mt-6 text-lg text-gray-600">
                        This notice describes how Healthaligndia Private Limited (CIN U62011WB2025PTC278525), operating Health Align, collects, uses, protects, and honours rights regarding digital personal data under India’s Digital Personal Data Protection (DPDP) Act, 2023.
                    </p>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Data Fiduciary identity</h2>
                        <p className="mt-2 text-gray-700">
                            HEALTHALIGNDIA PRIVATE LIMITED, Registered Office: N.S. Colony, Raiganj, Dist U/D, North Dinajpur, West Bengal, India, 733134, acts as the Data Fiduciary for personal data collected directly through Health Align websites and portals. Independent laboratories remain responsible for the diagnostic tests and reports they issue.
                        </p>
                    </section>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Personal data processed &amp; purpose</h2>
                        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-gray-700">
                            <li>Laboratory account, owner, pathologist, and staff details required to operate and verify your portal.</li>
                            <li>Patient test requests, prescriptions uploaded for quoting, sample collection details, and diagnostic reports assigned to your laboratory.</li>
                            <li>Payment, billing, and wallet payout records required for accounting and legal compliance.</li>
                        </ul>
                    </section>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Notice, consent &amp; limited sharing</h2>
                        <p className="mt-2 text-gray-700">
                            Data is processed based on informed consent when registering or handling patient test bookings. We share only the minimum data needed with infrastructure, OTP/SMS, payment, and notification providers. We do not sell personal data or medical reports.
                        </p>
                    </section>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Rights of a Data Principal</h2>
                        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-gray-700">
                            <li>Right to access a summary of personal data processed and entities with whom it has been shared.</li>
                            <li>Right to correction and updating of inaccurate or outdated details.</li>
                            <li>Right to erasure of data no longer required, subject to statutory medical, tax, and financial retention requirements.</li>
                            <li>Right to withdraw consent for optional processing, right to grievance redressal, and right to nominate under the DPDP Act.</li>
                        </ul>
                    </section>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Children’s data &amp; security safeguards</h2>
                        <p className="mt-2 text-gray-700">
                            Requests for patients under 18 are managed by a parent or lawful guardian. We maintain reasonable safeguards including TLS encryption, server-side role-based access control, HTTP-only session cookies, audit logs, and breach containment procedures in line with the DPDP Act, 2023.
                        </p>
                    </section>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Grievance redressal</h2>
                        <p className="mt-2 text-gray-700">
                            To exercise any right under the DPDP Act or submit a privacy grievance, contact our Support / Grievance Desk below. Unresolved grievances may also be escalated to the Data Protection Board of India as notified by the Government of India.
                        </p>
                    </section>

                    <p className="mt-12 border-t border-line pt-6 text-gray-700">
                        Questions? Call <SupportPhone className="font-semibold text-brand-700" /> or write to <SupportMail className="font-semibold text-brand-700" />.
                    </p>
                </div>
            </article>
        </FrontLayout>
    );
}
