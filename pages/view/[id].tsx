import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { motion } from 'framer-motion';
import {
    FlaskConical, MapPin, Clock, Phone, Shield,
    ArrowLeft, Loader2, AlertCircle, TestTube, CheckCircle, Sparkles, Star
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import ReviewSection from '@/components/ReviewSection';
import BookingModal from '@/components/BookingModal';

export default function LabDetail() {
    const router = useRouter();
    const { id } = router.query;
    const [loading, setLoading] = useState(true);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [lab, setLab] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (router.isReady && id) {
            const fetchLab = async () => {
                try {
                    setLoading(true);
                    setIsConfirmed(false);
                    const res = await apiService.read('labs', `id = ${id}`);
                    if (res.data && res.data.length > 0) {
                        setLab(res.data[0]);
                    } else {
                        throw new Error('Diagnostic center records not found');
                    }
                } catch (err: any) {
                    setError(err.message);
                } finally {
                    setLoading(false);
                }
            };
            fetchLab();
        }
    }, [router.isReady, id]);

    const handleConfirm = () => {
        setIsModalOpen(true);
    };

    const handleBookingSuccess = () => {
        setIsModalOpen(false);
        setIsConfirmed(true);
    };

    if (loading) {
        return (
            <Layout>
                <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
                    <div className="text-center">
                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="mb-8 p-5 bg-violet-100 dark:bg-violet-900/30 rounded-full inline-block">
                            <Loader2 className="w-12 h-12 text-violet-500" />
                        </motion.div>
                        <p className="text-xl font-black text-gray-500 dark:text-gray-400 tracking-tight">Syncing Diagnostic Network...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    if (error || !lab) {
        return (
            <Layout>
                <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50 dark:bg-gray-950">
                    <div className="max-w-md w-full bg-white dark:bg-gray-900 rounded-[2.5rem] p-12 text-center shadow-2xl border border-gray-100 dark:border-gray-800">
                        <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center mx-auto mb-8">
                            <AlertCircle className="w-10 h-10 text-red-500" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-4">Laboratory Missing</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-10 font-medium italic">{error || "The diagnostic center you're looking for isn't available right now."}</p>
                        <button onClick={() => router.push('/search/results')} className="w-full py-4 bg-violet-500 text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2">
                            <ArrowLeft className="w-5 h-5" /> Back to Search
                        </button>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title={`${lab.name} - Health Align Certified Diagnostic`}>
            <div className="min-h-screen bg-white dark:bg-gray-950 pt-24 pb-20">
                <div className="max-w-6xl mx-auto px-6">
                    {/* Minimal Breadcrumb */}
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-400 hover:text-gray-900 dark:hover:text-white font-semibold text-xs transition-colors mb-12 group"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Search
                    </button>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                        {/* Main Content Column */}
                        <div className="lg:col-span-8 space-y-20">
                            {/* Lab Header */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex flex-col md:flex-row gap-12 items-start"
                            >
                                <div className="w-40 h-40 md:w-48 md:h-48 rounded-[2.5rem] bg-gray-50 dark:bg-gray-900 flex items-center justify-center shrink-0 border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <FlaskConical className="w-16 h-16 text-violet-500" />
                                </div>

                                <div className="flex-1 space-y-6">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-500">NABL Accredited</span>
                                            <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
                                        </div>
                                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white tracking-tight leading-[1.1]">
                                            {lab.name}
                                        </h1>
                                        <div className="flex items-center gap-2 text-xl text-gray-400 dark:text-gray-500 font-medium pt-2">
                                            <MapPin className="w-5 h-5 text-violet-500/70" />
                                            {lab.address || lab.city || 'Raiganj'}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-8 pt-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Available Tests</p>
                                            <p className="text-lg font-semibold text-gray-900 dark:text-white">100+ Procedures</p>
                                        </div>
                                        <div className="w-px h-8 bg-gray-100 dark:bg-gray-800 self-center hidden sm:block" />
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Patient Rating</p>
                                            <div className="flex items-center gap-1.5 text-lg font-semibold text-gray-900 dark:text-white">
                                                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                                4.9 <span className="text-gray-400 text-sm font-medium">(1.2k+)</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Expertise Section */}
                            <motion.section
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="space-y-8"
                            >
                                <h3 className="text-xs uppercase font-bold tracking-[0.3em] text-gray-400">Diagnostic Expertise</h3>
                                <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                                    {lab.description || `${lab.name} provides comprehensive diagnostic services with state-of-the-art technology and expert pathologists. We ensure 100% accuracy in every clinical analysis.`}
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        'Modern Radiology & Imaging',
                                        'Advanced Molecular Pathology',
                                        'Complimentary Sample Collection',
                                        'Secure Online Report Access'
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center gap-4 p-5 bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                                            <CheckCircle className="w-5 h-5 text-violet-500" />
                                            <span className="font-semibold text-gray-700 dark:text-gray-300 text-sm">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.section>

                            {/* Reviews */}
                            <ReviewSection entityId={id as string} category="lab" accentColor="bg-violet-500" />
                        </div>

                        {/* Sidebar */}
                        <aside className="lg:col-span-4 space-y-8">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-gray-900 dark:bg-gray-900 rounded-[2.5rem] p-10 text-white shadow-xl shadow-violet-500/10 sticky top-24 border border-gray-800"
                            >
                                <h3 className="text-2xl font-bold mb-1 tracking-tight">Schedule Test</h3>
                                <p className="text-gray-400 text-sm mb-10">Instant booking for all major diagnostic tests.</p>

                                <div className="space-y-4 mb-10">
                                    <div className="p-5 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                                        <div className="text-[10px] font-bold uppercase tracking-widest text-violet-400">Next Slot</div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <Clock className="w-5 h-5 text-gray-400" />
                                                <span className="text-lg font-semibold tracking-tight text-gray-100">Today, 2:30 PM</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 px-2 text-gray-400">
                                        <Shield className="w-4 h-4" />
                                        <span className="text-xs font-medium">ISO 9001:2015 Certified</span>
                                    </div>
                                </div>

                                <button
                                    onClick={handleConfirm}
                                    disabled={isConfirmed}
                                    className="w-full py-5 bg-white text-gray-950 font-bold rounded-3xl hover:bg-gray-100 active:scale-[0.98] transition-all text-sm tracking-tight shadow-lg shadow-white/5 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isConfirmed ? (
                                        <>
                                            <CheckCircle className="w-5 h-5 text-green-500" />
                                            Booking Requested
                                        </>
                                    ) : (
                                        'Instant Booking'
                                    )}
                                </button>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="p-10 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 space-y-6"
                            >
                                <h4 className="text-xs uppercase font-bold tracking-[0.3em] text-gray-400">Service Hours</h4>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-semibold text-gray-500">Mon - Sat</span>
                                        <span className="font-bold text-gray-900 dark:text-white">08:00 AM - 09:00 PM</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-semibold text-gray-500">Sunday</span>
                                        <span className="font-bold text-rose-500">Emergency Only</span>
                                    </div>
                                </div>
                            </motion.div>
                        </aside>
                    </div>
                </div>

                <BookingModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    itemData={{
                        id: id as string,
                        name: lab.name,
                        category: 'lab'
                    }}
                    onSuccess={handleBookingSuccess}
                />
            </div>
        </Layout>
    );
}
