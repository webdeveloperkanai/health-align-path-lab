import Head from 'next/head';
import SignIn from '@/components/SignIn';

export default function LabLogin() {
    return (
        <>
            <Head><title>Let’s start | Health Align Laboratory</title><meta name="description" content="Open your laboratory or go back to it with your mobile number. New and existing laboratories start here." /><link rel="canonical" href="https://lab.healthalign.in/login" /><meta name="viewport" content="width=device-width, initial-scale=1" /></Head>
            <SignIn
                portal="Laboratory" module="lab" heading="From sample to report"
                onDone={(user) => { localStorage.setItem('lab_user', JSON.stringify(user)); window.location.href = '/dashboard'; }}
                steps={[
                    { title: 'A patient sends a prescription', text: 'Call them, agree on the tests, price and time.' },
                    { title: 'You collect the sample', text: 'At your laboratory or from their home.' },
                    { title: 'You enter the results', text: 'Type them in, or upload a report you already have.' },
                    { title: 'The patient gets the report', text: 'It appears in their Health Align app.' },
                ]}
                signUpTitle="Your laboratory" signUp={[{ name: 'name', label: 'Your full name' }, { name: 'organization', label: 'Laboratory name' }, { name: 'city', label: 'City', optional: true }]}
            />
        </>
    );
}
