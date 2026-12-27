import FrontLayout from '@/components/FrontLayout';
import Legal, { legalText } from '@/components/Legal';

export default function Page() {
    return <FrontLayout title="Cookie policy" description={legalText('cookies', 'Laboratory').intro}><Legal doc="cookies" portal="Laboratory" /></FrontLayout>;
}
