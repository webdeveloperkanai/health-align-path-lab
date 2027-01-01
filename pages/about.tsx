import type { GetServerSideProps } from 'next';
import { Landmark } from 'lucide-react';
import FrontLayout from '@/components/FrontLayout';
import { AboutPage } from '@/components/PublicPages';

interface BankDetails {
    bankName: string;
    accountName: string;
    accountNumber: string;
    ifsc: string;
    branch: string;
    accountType: string;
    upi: string;
}

const COMPANY = {
    legalName: 'HEALTHALIGNDIA PRIVATE LIMITED',
    displayName: 'Healthaligndia Private Limited',
    brandName: 'Health Align',
    cin: 'U62011WB2025PTC278525',
    status: 'Active',
    incorporatedOn: '16 April 2025',
    roc: 'RoC Kolkata, West Bengal',
    category: 'Company limited by shares (Non-government private company)',
    registeredAddress: 'N.S. Colony, Raiganj, Dist U/D, North Dinajpur, West Bengal, India, 733134',
};

const DIRECTORS = [
    {
        name: 'Kanai Shil',
        role: 'Director',
        note: 'Listed director of Healthaligndia Private Limited as per Ministry of Corporate Affairs (MCA) records.',
    },
    {
        name: 'Vairab Roy',
        role: 'Director',
        note: 'Listed director of Healthaligndia Private Limited as per Ministry of Corporate Affairs (MCA) records.',
    },
];

const HISTORY = [
    {
        date: '16 April 2025',
        title: 'Incorporation in West Bengal',
        detail: 'Healthaligndia Private Limited was formally incorporated under the Registrar of Companies, Kolkata (CIN U62011WB2025PTC278525) with its registered office in Raiganj, North Dinajpur, West Bengal.',
    },
    {
        date: '2025',
        title: 'Building the Health Align patient platform',
        detail: 'Focused on solving chamber queues and scattered paper prescriptions by giving patients numbered appointment times, transparent fees, and online access to prescriptions and lab reports.',
    },
    {
        date: '2025–Present',
        title: 'Dedicated portals for care partners',
        detail: 'Operating separate portals for patients, independent doctors, diagnostic laboratories, and pharmacies so each step of a visit stays connected through one verified platform.',
    },
];

const initials = (name: string) =>
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('');

export const getServerSideProps: GetServerSideProps<{ bank: BankDetails | null }> = async () => {
    const read = (k: string) => (process.env[k] ?? '').trim();
    const bankName = read('COMPANY_BANK_NAME');
    const accountName = read('COMPANY_BANK_ACCOUNT_NAME');
    const accountNumber = read('COMPANY_BANK_ACCOUNT_NUMBER');
    const ifsc = read('COMPANY_BANK_IFSC');
    const branch = read('COMPANY_BANK_BRANCH');
    const accountType = read('COMPANY_BANK_ACCOUNT_TYPE');
    const upi = read('COMPANY_BANK_UPI');
    const bank = !bankName && !accountNumber && !ifsc && !upi
        ? null
        : { bankName, accountName, accountNumber, ifsc, branch, accountType, upi };
    return { props: { bank } };
};

export default function Page({ bank }: { bank: BankDetails | null }) {
    const bankRows = bank
        ? ([
            ['Bank name', bank.bankName],
            ['Account holder', bank.accountName],
            ['Account number', bank.accountNumber],
            ['IFSC code', bank.ifsc],
            ['Branch', bank.branch],
            ['Account type', bank.accountType],
            ['UPI ID', bank.upi],
        ] as [string, string][]).filter(([, v]) => v)
        : [];

    return (
        <FrontLayout
            title="About us — Healthaligndia Private Limited"
            description="Health Align joins patients, doctors, laboratories and pharmacies. Corporate registration (CIN U62011WB2025PTC278525), directors Kanai Shil and Vairab Roy, history, and banking verification."
        >
            <AboutPage
                portal="lab"
                text="Health Align joins patients, doctors, laboratories and pharmacies. This portal is the laboratory's side of it, from the request to the report."
                own={[
                    { title: 'Laboratories are checked', text: 'We look at each laboratory before patients can find it on Health Align.' },
                    { title: 'The report is yours', text: 'It carries your name and your pathologist. Health Align never changes a result.' },
                ]}
            />

            <section className="border-t border-line bg-page">
                <div className="mx-auto max-w-6xl space-y-12 px-5 py-14 md:py-20">
                    <div>
                        <h2 className="text-3xl font-semibold">Company registration</h2>
                        <p className="mt-2 max-w-2xl text-gray-600">
                            Public corporate details recorded with the Ministry of Corporate Affairs (MCA), Government of India.
                        </p>
                        <dl className="mt-5 divide-y divide-line border-y border-line bg-white px-5 text-sm">
                            <Row label="Registered legal name" value={COMPANY.legalName} strong />
                            <Row label="Platform / brand" value={COMPANY.brandName} strong />
                            <Row label="CIN" value={COMPANY.cin} strong tabular />
                            <Row label="Company status" value={COMPANY.status} className="font-semibold text-green-700" />
                            <Row label="Date of incorporation" value={COMPANY.incorporatedOn} strong />
                            <Row label="Registrar of Companies" value={COMPANY.roc} />
                            <Row label="Company type" value={COMPANY.category} />
                            <Row label="Registered office" value={COMPANY.registeredAddress} />
                        </dl>
                    </div>

                    <div className="grid items-start gap-12 lg:grid-cols-2">
                        <div>
                            <h2 className="text-2xl font-semibold">Founders &amp; board of directors</h2>
                            <p className="mt-2 text-sm text-gray-600">
                                Current directors listed under {COMPANY.displayName} in Ministry of Corporate Affairs (MCA) filings.
                            </p>
                            <ul className="mt-5 divide-y divide-line border-y border-line bg-white px-5">
                                {DIRECTORS.map((person) => (
                                    <li key={person.name} className="flex items-start gap-4 py-5">
                                        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-brand-100 text-base font-semibold text-brand-700">
                                            {initials(person.name)}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-lg font-semibold text-ink">{person.name}</p>
                                            <p className="text-sm font-semibold text-brand-700">{person.role}</p>
                                            <p className="mt-1 text-sm text-gray-600">{person.note}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            <h3 className="mt-8 text-xl font-semibold">Management team</h3>
                            <p className="mt-2 text-sm leading-relaxed text-gray-700">
                                Day-to-day operations, doctor onboarding, laboratory coordination, and partner support are overseen by the company directors listed above alongside Health Align’s operations desk. Extended department lead profiles will be published here once confirmed.
                            </p>
                        </div>

                        <div>
                            <h2 className="text-2xl font-semibold">History of Health Align</h2>
                            <ol className="mt-5">
                                {HISTORY.map((m, i) => (
                                    <li key={m.title} className="relative flex gap-5 pb-7 last:pb-0">
                                        <span className="z-10 mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white tabular-nums">
                                            {i + 1}
                                        </span>
                                        {i < HISTORY.length - 1 && (
                                            <span aria-hidden className="absolute bottom-0 left-3.5 top-8 w-px bg-brand-200" />
                                        )}
                                        <div>
                                            <p className="text-sm font-semibold tabular-nums text-brand-700">{m.date}</p>
                                            <h3 className="mt-0.5 text-lg font-semibold text-ink">{m.title}</h3>
                                            <p className="mt-1 text-sm text-gray-700">{m.detail}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-2.5">
                            <Landmark aria-hidden className="h-5 w-5 text-brand-600" />
                            <h2 className="text-2xl font-semibold">Official banking details</h2>
                        </div>
                        {bankRows.length > 0 ? (
                            <>
                                <p className="mt-2 max-w-2xl text-gray-600">
                                    Always confirm the account holder name matches {COMPANY.legalName} before sending a transfer.
                                </p>
                                <dl className="mt-5 divide-y divide-line border-y border-line bg-white px-5 text-sm">
                                    {bankRows.map(([label, value]) => (
                                        <Row key={label} label={label} value={value} strong tabular />
                                    ))}
                                </dl>
                            </>
                        ) : (
                            <div className="mt-4 rounded-lg border border-line bg-white p-5 text-sm leading-relaxed text-gray-700">
                                <p className="font-semibold text-ink">Bank account details are verified directly with our accounts desk.</p>
                                <p className="mt-1.5">
                                    To protect partners and patients from payment fraud, direct transfer details are not shown here until published officially. Never transfer money to any personal account claiming to represent {COMPANY.displayName}. For settlements or official invoices, contact our support email or phone.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </FrontLayout>
    );
}

function Row({ label, value, strong = false, tabular = false, className = '' }: { label: string; value: string; strong?: boolean; tabular?: boolean; className?: string }) {
    return (
        <div className="grid gap-1 py-3.5 sm:grid-cols-[14rem_1fr] sm:gap-6">
            <dt className="text-muted">{label}</dt>
            <dd className={className || `${strong ? 'font-semibold' : ''} ${tabular ? 'tabular-nums' : ''} text-ink`}>{value}</dd>
        </div>
    );
}
