import Link from 'next/link';
import FrontLayout from '@/components/FrontLayout';
import { Closing, Hero, Questions, Section } from '@/components/PublicSite';
import { GROUPS } from '@/lib/questions';

export default function Page() {
    return (
        <FrontLayout title="Questions and answers" description="Price, tests, home collection, reports, commissions and payouts for laboratories on Health Align.">
            <Hero title="Questions and answers" text="How requests, reports and money work, in plain words." />
            {GROUPS.map((g) => <Section key={g.title} title={g.title}><Questions items={g.items} /></Section>)}
            <Closing title="Not answered here?" text="Call us or send a message. A person answers." action={<Link href="/contact" className="ha-btn !min-h-12 bg-white !px-6 text-brand-700 hover:bg-brand-50">Contact us</Link>} />
        </FrontLayout>
    );
}
