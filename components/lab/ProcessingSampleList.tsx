import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FlaskConical, Search, FileText, Activity,
    Calendar, Phone, User, CheckCircle2,
    Upload, ArrowRight
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';

export default function ProcessingSampleList() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [requests, setRequests] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Upload Modal State
    const [selectedRequest, setSelectedRequest] = useState<any>(null);
    const [reportUrl, setReportUrl] = useState('');
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('lab_user');
        if (!storedUser) {
            router.push('');
            return;
        }
        try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            fetchRequests(parsedUser.lab_id || parsedUser.lab?.id || parsedUser.id);
        } catch (e) {
            router.push('');
        }
    }, []);

    const fetchRequests = async (labId: any) => {
        setLoading(true);
        try {
            const res = await apiService.read('lab_requests', `lab_id = ${labId} AND (status = 'processing' OR status = 'pending')`); // 'pending' legacy check
            if (!res.err) {
                setRequests(res.data || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUploadReport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRequest || !reportUrl) return;

        setIsSubmitting(true);
        try {
            const payload = {
                status: 'completed',
                report_url: reportUrl,
                completed_at: new Date().toISOString()
            };

            const res = await apiService.update('lab_requests', `id=${selectedRequest.id}`, payload);
            if (!res.err) {
                toast.success("Report uploaded & sent");
                fetchRequests(user.lab_id || user.lab?.id || user.id);
                setIsUploadModalOpen(false);
                setSelectedRequest(null);
                setReportUrl('');
            } else {
                toast.error("Failed to update request");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Grouping Logic
    const groupedRequests = requests.reduce((groups: any, req: any) => {
        const key = req.invoice_id || `${req.patient_name}_${req.patient_phone}_${new Date(req.created_at).toDateString()}`;
        if (!groups[key]) {
            groups[key] = {
                id: key,
                invoice_id: req.invoice_id,
                patient_name: req.patient_name,
                patient_phone: req.patient_phone,
                patient_gender: req.patient_gender,
                patient_age: req.patient_age,
                doctor_name: req.doctor_name,
                created_at: req.created_at,
                items: []
            };
        }
        groups[key].items.push(req);
        return groups;
    }, {});

    const groupsArray = Object.values(groupedRequests).sort((a: any, b: any) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const filteredGroups = groupsArray.filter((group: any) =>
        group.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (group.invoice_id || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading && !user) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;

    return (
        <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-black mb-2 tracking-tight">Processing</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium tracking-tight">Enter results or upload reports.</p>
                </div>
            </div>

            {/* Search */}
            <div className="mb-8 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by patient name or Invoice ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full md:w-96 pl-12 pr-4 py-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 focus:ring-2 focus:ring-orange-500/20 outline-none font-medium transition-all shadow-sm"
                />
            </div>

            {/* Grouped Cards */}
            <div className="space-y-4">
                <AnimatePresence>
                    {filteredGroups.map((group: any) => (
                        <motion.div
                            key={group.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-lg hover:shadow-xl transition-all"
                        >
                            <div className="flex flex-col lg:flex-row gap-8">
                                <div className="flex gap-5 flex-1">
                                    <div className="w-16 h-16 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center shrink-0">
                                        <Activity className="w-8 h-8" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center gap-3 mb-2">
                                            <h3 className="text-2xl font-black tracking-tight">{group.patient_name}</h3>
                                            <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg text-[10px] font-black uppercase">
                                                {group.items.length} Tests
                                            </span>
                                            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-400 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                                {group.invoice_id ? `#${group.invoice_id}` : 'Walk-in'}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-4 text-xs text-gray-500 font-bold mb-4">
                                            <div className="flex items-center gap-1">
                                                <User className="w-3 h-3" />
                                                {group.patient_gender}, {group.patient_age} yrs
                                            </div>
                                            {group.patient_phone && (
                                                <div className="flex items-center gap-1">
                                                    <Phone className="w-3 h-3" />
                                                    {group.patient_phone}
                                                </div>
                                            )}
                                            <div className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(group.created_at).toLocaleString()}
                                            </div>
                                            {group.doctor_name && (
                                                <div className="flex items-center gap-1 text-orange-500">
                                                    <CheckCircle2 className="w-3 h-3" />
                                                    Ref: {group.doctor_name}
                                                </div>
                                            )}
                                        </div>

                                        {/* Test List */}
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {group.items.map((item: any) => (
                                                <span key={item.id} className="px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-300">
                                                    {item.test_name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 lg:self-center w-full lg:w-auto">
                                    <button
                                        onClick={() => router.push(`/requests/generate/${group.items[0].id}`)}
                                        className="w-full lg:w-auto px-8 py-4 bg-purple-500 hover:bg-purple-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-purple-500/20 transition-all flex items-center justify-center gap-3"
                                    >
                                        <FileText className="w-5 h-5" />
                                        Build Unified Report
                                    </button>
                                    <button
                                        onClick={() => {
                                            setSelectedRequest(group.items[0]);
                                            setIsUploadModalOpen(true);
                                        }}
                                        className="w-full lg:w-auto px-8 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3"
                                    >
                                        <Upload className="w-5 h-5" />
                                        Upload PDF
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {filteredGroups.length === 0 && !loading && (
                    <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
                        <Activity className="w-16 h-16 mb-4 opacity-20" />
                        <p className="font-bold text-lg">No processing items</p>
                        <p className="text-sm">Start processing samples from collection list.</p>
                    </div>
                )}
            </div>

            {/* Upload Modal */}
            <AnimatePresence>
                {isUploadModalOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                            onClick={() => setIsUploadModalOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 100, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 100, scale: 0.95 }}
                            className="fixed inset-x-4 bottom-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[500px] bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 z-50 shadow-2xl"
                        >
                            <h2 className="text-2xl font-black mb-2">Upload Report</h2>
                            <p className="text-gray-500 mb-6">Enter reference URL for {selectedRequest?.test_name}.</p>

                            <form onSubmit={handleUploadReport} className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Report URL (PDF/Image)</label>
                                    <div className="relative">
                                        <input
                                            type="url"
                                            required
                                            value={reportUrl}
                                            onChange={e => setReportUrl(e.target.value)}
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-medium focus:ring-2 focus:ring-orange-500/20"
                                            placeholder="https://..."
                                        />
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-orange-500/20 transition-all disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Uploading...' : 'Confirm Upload'}
                                </button>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
