import FrontLayout from '@/components/FrontLayout';
import { ContactPage } from '@/components/PublicPages';

export default function Page() {
    return (
        <FrontLayout title="Contact" description="Phone, email, office address and a message form for laboratories that use or want to use Health Align.">
            <ContactPage name="Laboratory portal" text="Opening an account, the price, a request, a report or a payout: call, write, or send the form below."
                topics={['Opening an account', 'Price', 'Approval of my laboratory', 'A request or a patient', 'Reports', 'Payments and payouts', 'Something does not work', 'Something else']}
                ready={[{ title: 'For your account', text: 'The mobile number of your account and the name of the laboratory.' }, { title: 'For a request or a report', text: 'The bill number and the date of the visit.' }, { title: 'For a payout', text: 'The date you asked for it and the amount.' }, { title: 'For a fault', text: 'What you pressed, what you saw, and a screenshot if you can.' }]} />
        </FrontLayout>
    );
}
