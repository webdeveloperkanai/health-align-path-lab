import Link from 'next/link';
import FrontLayout from '@/components/FrontLayout';
import { Hero, Section, Tasks } from '@/components/PublicSite';
import { SupportPhone } from '@/components/Support';

export default function Page() {
    return (
        <FrontLayout title="Price" description="Ask for the price of the Health Align laboratory portal. You hear all charges before you start.">
            <Hero title="You hear the price before you start" text="Tell us your town and how many patients you see in a day. We explain every charge on the phone or in writing."
                actions={<><SupportPhone className="ha-btn ha-btn-primary !min-h-12 !px-6">Call </SupportPhone><Link href="/contact" className="ha-btn ha-btn-plain !min-h-12 !px-6">Send a message</Link></>} />
            <Section title="Good to know"><Tasks items={[
                { title: 'No card is asked for', text: 'You open the account with your phone number and the name of the laboratory.' },
                { title: 'Nothing renews on its own', text: 'The portal does not take any automatic payment from you.' },
                { title: 'You set the test prices', text: 'Your price is what patients see for each test. Our own charge is listed separately before they pay.' },
                { title: 'Approval before patients see you', text: 'Your counter works at once. Patients can find you after we have approved the laboratory.' },
            ]} /></Section>
        </FrontLayout>
    );
}
