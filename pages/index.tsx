import Link from 'next/link';
import FrontLayout from '@/components/FrontLayout';
import { NewPrescription, SamplePath, TryReport } from '@/components/lab/PublicExamples';
import { Closing, Example, Hero, Numbers, Questions, Reasons, Section, Show, Voices } from '@/components/PublicSite';
import { COMMON } from '@/lib/questions';

export default function HomePage() {
    return (
        <FrontLayout title="Requests, samples, bills and reports" description="For pathology laboratories and collection centres: take requests from the counter and the app, follow every sample, print bills and send reports to the patient.">
            <Hero
                title="The report reaches the patient before they ask for it"
                text="Take the request, follow the sample, type the results. The finished report carries your name, and the patient opens it on the phone."
                actions={<><Link href="/login" className="ha-btn ha-btn-primary !min-h-12 !px-6">Open your laboratory</Link><Link href="/features" className="ha-btn ha-btn-plain !min-h-12 !px-6">See what it does</Link></>}
            ><Example note="Try it: change a result and watch the mark beside it"><TryReport /></Example></Hero>
            <Numbers portal="lab" />
            <section className="border-t border-line"><Section title="Why laboratories change to it">
                <Reasons usual="Register and WhatsApp" items={[
                    { about: 'New patients', before: 'They come if they already know your laboratory.', now: 'Patients nearby find you on Health Align and send their prescription.' },
                    { about: 'Finding a sample', before: 'You look through the register to see where it stands.', now: 'Every visit stands in one of four lists, from collection to report.' },
                    { about: 'Typing reports', before: 'A document is copied and changed by hand, and an old name stays in it.', now: 'The lines are prepared, the patient\'s details are filled in, and high or low values are marked.' },
                    { about: '"Is my report ready?"', before: 'The phone rings all afternoon.', now: 'The patient who booked in the app sees the report when you complete it.' },
                    { about: 'Agents and doctors', before: 'Commission is worked out from memory at the end of the month.', now: 'It is counted for each bill, with what you owe and what you have paid.' },
                ]} />
            </Section></section>
            <Show turn title="Prescriptions come to you" text="A patient sends a photo of the prescription. Nothing is charged until you have spoken." points={['Call the patient and agree on tests, price and time', 'Collect at the laboratory or from home', 'The patient pays after you confirm']}><Example note="Example of a request from the app"><NewPrescription /></Example></Show>
            <Show title="You always know where a sample is" text="One press moves a visit to the next list, so the counter, the collector and the technician see the same thing." points={['Requests from the counter and the app together', 'A bill for each visit, with your tax if you use one', 'Search by patient, phone, test or doctor']}><Example note="Example of a morning"><SamplePath /></Example></Show>
            <Voices portal="lab" title="What laboratories say about it" />
            <section className="border-t border-line bg-page"><Section title="How to start">
                <ol className="grid gap-8 md:grid-cols-3">
                    {[['Verify your phone', 'Enter the code we send, your name and the name of the laboratory.'], ['Choose your tests', 'Tick them in the catalogue and write your own prices.'], ['Take the first request', 'Your counter works at once. Patients find you after approval.']].map(([t, d], i) => <li key={t} className="border-t-2 border-brand-600 pt-5"><p className="text-lg font-semibold">{i + 1}. {t}</p><p className="mt-1 text-gray-600">{d}</p></li>)}
                </ol>
            </Section></section>
            <section className="border-t border-line"><Section title="Questions laboratories ask first"><Questions items={COMMON} /><Link href="/faq" className="mt-6 inline-block font-semibold text-brand-700 hover:underline">All questions and answers</Link></Section></section>
            <Closing title="Make your next report here" text="Open the account with your phone and try it with one patient at the counter." action={<Link href="/login" className="ha-btn !min-h-12 bg-white !px-6 text-brand-700 hover:bg-brand-50">Open your laboratory</Link>} />
        </FrontLayout>
    );
}
