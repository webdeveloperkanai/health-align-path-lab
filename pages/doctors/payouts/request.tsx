import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { Stethoscope, ArrowLeft, Send } from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';

const DoctorPayoutRequest: NextPageWithLayout = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    return (
        <>
            <Head>
                <title>Doctor Payout Request | Health Align</title>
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
                    <h1 className="text-3xl font-semibold text-gray-900">Request <span className="text-emerald-500">Doctor Payout</span></h1>
                    <p className="text-gray-500 font-medium">Manage referral commissions for consulting doctors</p>
                </div>

                <div className="bg-white rounded-xl p-10 border border-gray-100 shadow-xl">
                    <div className="max-w-md mx-auto text-center space-y-6">
                        <div className="w-20 h-20 bg-emerald-50 rounded-xl flex items-center justify-center mx-auto">
                            <Stethoscope className="w-10 h-10 text-emerald-500" />
                        </div>
                        <h2 className="text-2xl font-semibold">Coming Soon</h2>
                        <p className="text-gray-500 font-medium">Referral doctor payout management is under development. You will be able to track and settle commissions here soon.</p>
                        <button
                            onClick={() => router.back()}
                            className="w-full py-4 bg-gray-900 text-white rounded-2xl font-semibold text-xs shadow-xl transition-all"
                        >
                            Return to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

DoctorPayoutRequest.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default DoctorPayoutRequest;
