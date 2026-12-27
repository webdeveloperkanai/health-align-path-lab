import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { PageHead } from '@/components/kit';
import MyWallet from '@/components/Wallet';

const WalletPage: NextPageWithLayout = () => <><PageHead title="Wallet" about="Tests that patients paid online come here when the report is ready." /><MyWallet /></>;
WalletPage.getLayout = (page: ReactElement) => <LabLayout>{page}</LabLayout>;
export default WalletPage;
