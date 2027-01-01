import FrontLayout from '@/components/FrontLayout';
import { SupportMail, SupportPhone } from '@/components/Support';

export default function HipaaCompliancePage() {
    return (
        <FrontLayout
            title="HIPAA Compliance"
            description="How Healthaligndia Private Limited applies HIPAA-aligned technical, administrative, and physical safeguards for health data on Health Align Laboratory."
        >
            <article className="bg-white">
                <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
                    <h1 className="text-4xl font-semibold">HIPAA-aligned health data security</h1>
                    <p className="mt-2 text-sm text-muted">Last updated: 1 January 2027</p>
                    <p className="mt-6 text-lg text-gray-600">
                        Health Align is operated by Healthaligndia Private Limited (CIN U62011WB2025PTC278525). HIPAA (1996) is a United States federal law; while Health Align operates in India under Indian law including the Digital Personal Data Protection (DPDP) Act, 2023, we model our health data safeguards on core HIPAA security principles.
                    </p>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Scope &amp; regulatory note</h2>
                        <p className="mt-2 text-gray-700">
                            Health Align is governed by Indian data protection and healthcare laws and does not claim formal US federal HHS HIPAA certification. This page outlines the safeguards applied to lab requests, diagnostic reports, and patient records on the platform.
                        </p>
                    </section>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Technical safeguards</h2>
                        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-gray-700">
                            <li>Encrypted transport using HTTPS/TLS across portals, apps, and backend APIs.</li>
                            <li>Server-side role-based access control separating patient, doctor, laboratory, pharmacy, and admin data.</li>
                            <li>Signed, HTTP-only session cookies and verified OTP/password sign-in.</li>
                            <li>Private report links, request rate limiting, and signed server-to-server database requests.</li>
                        </ul>
                    </section>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Administrative &amp; physical safeguards</h2>
                        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-gray-700">
                            <li>Laboratories and staff accounts are verified before accessing patient bookings.</li>
                            <li>Administrative changes are written to the audit log with timestamp, actor, and reason.</li>
                            <li>Secrets and credentials live strictly in server environment configuration, never in client code.</li>
                            <li>Health Align does not sell patient medical records or laboratory data.</li>
                        </ul>
                    </section>

                    <section className="mt-9">
                        <h2 className="text-2xl font-semibold">Incident response</h2>
                        <p className="mt-2 text-gray-700">
                            Any suspected security incident or unauthorized access is investigated promptly, affected sessions or access are restricted, and affected parties and authorities are notified where required by applicable law.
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
