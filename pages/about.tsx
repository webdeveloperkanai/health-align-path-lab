import FrontLayout from '@/components/FrontLayout';
import { AboutPage } from '@/components/PublicPages';

export default function Page() {
    return (
        <FrontLayout title="About us" description="Health Align joins patients, doctors, laboratories and pharmacies. Who we are and the rules we work by.">
            <AboutPage portal="lab" text="Health Align joins patients, doctors, laboratories and pharmacies. This portal is the laboratory's side of it, from the request to the report."
                own={[{ title: 'Laboratories are checked', text: 'We look at each laboratory before patients can find it on Health Align.' }, { title: 'The report is yours', text: 'It carries your name and your pathologist. Health Align never changes a result.' }]} />
        </FrontLayout>
    );
}
