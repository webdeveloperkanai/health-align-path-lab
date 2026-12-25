import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import WorkList from '@/components/lab/WorkList';

const Page: NextPageWithLayout = () => <WorkList stage="sample_collected" />;
Page.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default Page;
