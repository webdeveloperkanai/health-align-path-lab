import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { History, ArrowLeft } from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';

const DoctorPayoutHistory: NextPageWithLayout = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    return (
        <>
            <Head>
                <title>Doctor Payout History | Health Align</title>
            </Head>

            <div className="space-y-8">
                <div className="pb-6 border-b border-gray-100">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-2 text-sm font-bold"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                    </button>
                    <h1 className="text-3xl font-semibold text-gray-900">Doctor Payout <span className="text-emerald-500">History</span></h1>
                    <p className="text-gray-500 font-medium">History of processed consulting doctor commissions</p>
                </div>

                <div className="bg-white rounded-xl p-10 border border-gray-100 shadow-xl">
                    <div className="max-w-md mx-auto text-center space-y-6">
                        <div className="w-20 h-20 bg-blue-50 rounded-xl flex items-center justify-center mx-auto">
                            <History className="w-10 h-10 text-blue-500" />
                        </div>
                        <h2 className="text-2xl font-semibold">No Records Found</h2>
                        <p className="text-gray-500 font-medium">There are no doctor payout records available in the history yet.</p>
                    </div>
                </div>
            </div>
        </>
    );
};

DoctorPayoutHistory.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default DoctorPayoutHistory;
