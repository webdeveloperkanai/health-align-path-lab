import FrontLayout from '@/components/FrontLayout';
import Legal, { legalText } from '@/components/Legal';

export default function Page() {
    return <FrontLayout title="Privacy policy" description={legalText('privacy', 'Laboratory').intro}><Legal doc="privacy" portal="Laboratory" /></FrontLayout>;
}
