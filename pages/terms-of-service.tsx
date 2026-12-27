import FrontLayout from '@/components/FrontLayout';
import Legal, { legalText } from '@/components/Legal';

export default function Page() {
    return <FrontLayout title="Terms of service" description={legalText('terms', 'Laboratory').intro}><Legal doc="terms" portal="Laboratory" /></FrontLayout>;
}
