import FrontLayout from '@/components/FrontLayout';
import Legal, { legalText } from '@/components/Legal';

export default function Page() {
    return <FrontLayout title="Data safety" description={legalText('safety', 'Laboratory').intro}><Legal doc="safety" portal="Laboratory" /></FrontLayout>;
}
