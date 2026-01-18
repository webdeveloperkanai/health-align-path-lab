import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FlaskConical, Search, FileText, CheckCircle,
    XCircle, ChevronLeft, Upload, Clock, User,
    Calendar, Phone, Activity, Package
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';

interface RequestListProps {
    title: string;
    description: string;
    initialStatus: string;
    patientWise?: boolean;
}

export default function RequestList({ title, description, initialStatus, patientWise = false }: RequestListProps) {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [requests, setRequests] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState(initialStatus);

    // Upload Modal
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
            const res = await apiService.read('lab_requests', `lab_id = ${labId}`);
            if (!res.err) {
                setRequests(res.data || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: any, newStatus: string) => {
        try {
            const res = await apiService.update('lab_requests', `id=${id}`, { status: newStatus });
            if (!res.err) {
                toast.success(`Moved to ${newStatus.replace('_', ' ')}`);
                fetchRequests(user.lab_id || user.lab?.id || user.id);
            }
        } catch (e) {
            toast.error("Failed to update status");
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

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Reset page when search or filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, statusFilter]);

    const filteredRequests = requests.filter(req => {
        const matchesSearch =
            req.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            req.patient_phone?.includes(searchQuery) ||
            req.id?.toString().includes(searchQuery);

        let matchesStatus = false;
        if (statusFilter === 'all') matchesStatus = true;
        else if (statusFilter === 'today') {
            const today = new Date().toLocaleDateString();
            matchesStatus = new Date(req.created_at).toLocaleDateString() === today;
        } else matchesStatus = req.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const groupedRequests = patientWise ? (() => {
        const groups: { [key: string]: any } = {};
        filteredRequests.forEach(req => {
            const dateKey = new Date(req.created_at).toISOString().split('T')[0];
            const groupKey = req.invoice_id || `${req.patient_phone}-${dateKey}`;

            if (!groups[groupKey]) {
                groups[groupKey] = {
                    id: groupKey,
                    patient_name: req.patient_name,
                    patient_phone: req.patient_phone,
                    patient_age: req.patient_age,
                    patient_gender: req.patient_gender,
                    doctor_name: req.doctor_name,
                    created_at: req.created_at,
                    status: req.status,
                    items: []
                };
            }
            groups[groupKey].items.push(req);
        });
        return Object.values(groups).sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    })() : [];

    // Pagination Logic
    const totalItems = patientWise ? groupedRequests.length : filteredRequests.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const paginatedItems = patientWise
        ? groupedRequests.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
        : filteredRequests.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    if (loading && !user) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;

    return (
        <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-black mb-2 tracking-tight">{title}</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium tracking-tight">{description}</p>
                </div>
                <button
                    onClick={() => router.push('/requests/new')}
                    className="px-8 py-4 bg-orange-500 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-xs hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 flex items-center gap-2"
                >
                    <User className="w-4 h-4" />
                    New Request
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by patient name or ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 focus:ring-2 focus:ring-orange-500/20 outline-none font-medium transition-all shadow-sm"
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-4 md:pb-0 scrollbar-hide">
                    {[
                        { id: 'today', label: 'Today Only' },
                        { id: initialStatus, label: 'Current View' },
                        { id: 'all', label: 'Show All' }
                    ].filter((v, i, a) => a.findIndex(t => t.id === v.id) === i).map(status => (
                        <button
                            key={status.id}
                            onClick={() => setStatusFilter(status.id)}
                            className={`px-6 py-4 rounded-3xl font-black uppercase text-[10px] tracking-[0.2em] whitespace-nowrap transition-all shadow-sm ${statusFilter === status.id
                                ? 'bg-orange-500 text-white shadow-orange-500/20 shadow-lg scale-105'
                                : 'bg-white dark:bg-gray-900 text-gray-400 border border-gray-100 dark:border-gray-800 hover:text-gray-900 dark:hover:text-white'
                                }`}
                        >
                            {status.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Requests List */}
            <div className="space-y-4 mb-8">
                <AnimatePresence mode="wait">
                    {!patientWise ? (
                        paginatedItems.map((req: any) => (
                            <motion.div
                                key={req.id}
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-lg hover:shadow-xl transition-all"
                            >
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                    <div className="flex gap-4">
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${req.status === 'completed' ? 'bg-green-50 text-green-500' :
                                            req.status === 'cancelled' ? 'bg-red-50 text-red-500' :
                                                'bg-blue-50 text-blue-500'
                                            }`}>
                                            <FlaskConical className="w-8 h-8" />
                                            <span className="text-xl font-black">{req.status === 'completed' ? '✓' : req.patient_name?.charAt(0)}</span>
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-1">
                                                <h3 className="text-xl font-bold">{req.test_name || 'Diagnostic Test'}</h3>
                                                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${req.status === 'completed' ? 'bg-green-100 text-green-600' :
                                                    req.status === 'pending_sample' ? 'bg-orange-100 text-orange-600' :
                                                        req.status === 'sample_collected' ? 'bg-indigo-100 text-indigo-600' :
                                                            req.status === 'processing' ? 'bg-blue-100 text-blue-600' :
                                                                'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {req.status?.replace('_', ' ')}
                                                </span>
                                            </div>
                                            <p className="font-medium text-gray-900 dark:text-white mb-2">{req.patient_name}</p>
                                            <div className="flex flex-wrap gap-4 text-xs text-gray-500 font-medium">
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {new Date(req.created_at).toLocaleDateString()}
                                                </div>
                                                {req.patient_phone && (
                                                    <div className="flex items-center gap-1">
                                                        <Phone className="w-3 h-3" />
                                                        {req.patient_phone}
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-1">
                                                    <FileText className="w-3 h-3" />
                                                    ID: #{req.id}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        {req.status === 'pending_sample' && (
                                            <button
                                                onClick={() => updateStatus(req.id, 'sample_collected')}
                                                className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-orange-500/20 transition-all flex items-center gap-2"
                                            >
                                                <Package className="w-4 h-4" />
                                                Collect Sample
                                            </button>
                                        )}
                                        {req.status === 'sample_collected' && (
                                            <button
                                                onClick={() => updateStatus(req.id, 'processing')}
                                                className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2"
                                            >
                                                <Activity className="w-4 h-4" />
                                                Start Processing
                                            </button>
                                        )}
                                        {(req.status === 'processing' || req.status === 'pending' || req.status === 'sample_collected') && (
                                            <>
                                                <button
                                                    onClick={() => router.push(`/requests/generate/${req.id}`)}
                                                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
                                                >
                                                    <FileText className="w-4 h-4" />
                                                    Build Report
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setSelectedRequest(req);
                                                        setIsUploadModalOpen(true);
                                                    }}
                                                    className="px-6 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-xl font-bold text-sm transition-all flex items-center gap-2"
                                                >
                                                    <Upload className="w-4 h-4" />
                                                    Upload PDF
                                                </button>
                                            </>
                                        )}
                                        {req.status === 'completed' && req.report_url && (
                                            <button
                                                onClick={() => router.push(req.report_url)}
                                                className="px-6 py-3 bg-green-50 text-green-600 hover:bg-green-100 rounded-xl font-bold text-sm transition-all flex items-center gap-2"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                                View Report
                                            </button>
                                        )}
                                        {req.status === 'completed' && !req.report_url && (
                                            <button
                                                onClick={() => router.push(`/reports/${req.id}`)}
                                                className="px-6 py-3 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl font-bold text-sm transition-all flex items-center gap-2"
                                            >
                                                <FileText className="w-4 h-4" />
                                                View Report
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        paginatedItems.map((group: any) => (
                            <motion.div
                                key={group.id}
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="bg-white dark:bg-gray-900 overflow-hidden rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-lg hover:shadow-xl transition-all"
                            >
                                <div className="p-8">
                                    <div className="flex flex-col md:flex-row justify-between gap-6 mb-8">
                                        <div className="flex gap-5">
                                            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center text-gray-400 font-black text-2xl">
                                                {group.patient_name?.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h3 className="text-2xl font-black tracking-tight">{group.patient_name}</h3>
                                                    <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-500">
                                                        {group.items.length} Tests
                                                    </span>
                                                </div>
                                                <div className="flex flex-wrap gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
                                                    <div className="flex items-center gap-1.5">
                                                        <Calendar className="w-3.5 h-3.5" />
                                                        {new Date(group.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <Phone className="w-3.5 h-3.5" />
                                                        {group.patient_phone}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => router.push(`/reports/${group.items[0].id}`)}
                                                className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all shadow-xl active:scale-95"
                                            >
                                                Full Report
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {group.items.map((item: any) => (
                                            <div key={item.id} className="p-5 bg-gray-50 dark:bg-gray-800/50 rounded-[1.5rem] border border-gray-100/50 dark:border-gray-700/50 flex items-center justify-between">
                                                <div>
                                                    <p className="font-black text-sm mb-1">{item.test_name}</p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">#{item.id}</p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase ${item.status === 'completed' ? 'bg-green-100 text-green-600' :
                                                        item.status === 'pending_sample' ? 'bg-orange-100 text-orange-600' :
                                                            item.status === 'sample_collected' ? 'bg-indigo-100 text-indigo-600' :
                                                                item.status === 'processing' ? 'bg-blue-100 text-blue-600' :
                                                                    'bg-gray-100 text-gray-600'
                                                        }`}>
                                                        {item.status?.replace('_', ' ')}
                                                    </span>
                                                    {item.status !== 'completed' && (
                                                        <button
                                                            onClick={() => router.push(`/requests/generate/${item.id}`)}
                                                            className="p-2 bg-white dark:bg-gray-700 rounded-lg text-gray-400 hover:text-indigo-600 transition-colors"
                                                        >
                                                            <Activity className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8 pb-8">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-sm transition-all"
                    >
                        Previous
                    </button>
                    <span className="text-sm font-bold text-gray-500">
                        Page {currentPage} of {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-sm transition-all"
                    >
                        Next
                    </button>
                </div>
            )}

            {((!patientWise && filteredRequests.length === 0) || (patientWise && groupedRequests.length === 0)) && !loading && (
                <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
                    <FileText className="w-16 h-16 mb-4 opacity-20" />
                    <p className="font-bold text-lg">No requests found</p>
                    <p className="text-sm">New test requests will appear here.</p>
                </div>
            )}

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
                            <p className="text-gray-500 mb-6">Enter the URL for {selectedRequest?.patient_name}'s test report.</p>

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
                                    <p className="text-[10px] text-gray-400 mt-2 ml-2 font-medium">
                                        * In a real app, this would be a file uploader connected to storage.
                                    </p>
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
