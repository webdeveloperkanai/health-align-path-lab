import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FlaskConical, Search, FileText, Package,
    Calendar, Phone, User, Clock, CheckCircle2, ChevronLeft
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';

export default function PendingSampleList() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [requests, setRequests] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(15);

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
            const res = await apiService.read('lab_requests', `lab_id = ${labId} AND status = 'pending_sample'`);
            if (!res.err) {
                setRequests(res.data || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCollectSample = async (group: any) => {
        try {
            // Optimistic update
            const requestIds = group.items.map((r: any) => r.id);
            const remaining = requests.filter(r => !requestIds.includes(r.id));
            setRequests(remaining);

            // Bulk update via API
            // Assuming no bulk update endpoint, we loop. Ideally backend supports "WHERE id IN (...)"
            const promises = requestIds.map((id: any) =>
                apiService.update('lab_requests', `id=${id}`, { status: 'sample_collected' })
            );

            await Promise.all(promises);
            toast.success("Samples marked collected");
            fetchRequests(user.lab_id || user.lab?.id || user.id); // Refresh to be sure
        } catch (e) {
            toast.error("Failed to update status");
            fetchRequests(user.lab_id || user.lab?.id || user.id); // Revert on error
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

    // Pagination Logic
    const totalPages = Math.ceil(filteredGroups.length / itemsPerPage);
    const paginatedGroups = filteredGroups.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Reset to page 1 when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, itemsPerPage]);

    if (loading && !user) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;

    return (
        <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-black mb-2 tracking-tight">Pending Samples</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium tracking-tight">Grouped by patient visit. One click to collect.</p>
                </div>
                <button
                    onClick={() => router.push('/requests/new')}
                    className="px-8 py-4 bg-orange-500 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-xs hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20 flex items-center gap-2"
                >
                    <User className="w-4 h-4" />
                    New Patient
                </button>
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
                    {paginatedGroups.map((group: any) => (
                        <motion.div
                            key={group.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-lg hover:shadow-xl transition-all"
                        >
                            <div className="flex flex-col lg:flex-row justify-between gap-8">
                                <div className="flex gap-5">
                                    <div className="w-16 h-16 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center shrink-0">
                                        <FlaskConical className="w-8 h-8" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center gap-3 mb-2">
                                            <h3 className="text-2xl font-black tracking-tight">{group.patient_name}</h3>
                                            <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg text-[10px] font-black uppercase">
                                                {group.items.length} Tests
                                            </span>
                                            {group.invoice_id && (
                                                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-400 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                                    #{group.invoice_id}
                                                </span>
                                            )}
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
                                        <div className="flex flex-wrap gap-2">
                                            {group.items.map((item: any) => (
                                                <span key={item.id} className="px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-300">
                                                    {item.test_name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center lg:self-center">
                                    <button
                                        onClick={() => handleCollectSample(group)}
                                        className="w-full lg:w-auto px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-orange-500/20 transition-all flex items-center justify-center gap-3"
                                    >
                                        <Package className="w-5 h-5" />
                                        Collect All Samples
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {filteredGroups.length === 0 && !loading && (
                    <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
                        <FlaskConical className="w-16 h-16 mb-4 opacity-20" />
                        <p className="font-bold text-lg">No pending samples</p>
                        <p className="text-sm">Great job! All samples collected.</p>
                    </div>
                )}
            </div>

            {/* Pagination Controls */}
            {
                filteredGroups.length > 0 && (
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-8">
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                            <span>Show</span>
                            <select
                                value={itemsPerPage}
                                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-orange-500/20"
                            >
                                <option value={10}>10</option>
                                <option value={15}>15</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                            <span>per page</span>
                        </div>

                        <div className="flex items-center gap-2 bg-white dark:bg-gray-900 p-1 rounded-xl border border-gray-200 dark:border-gray-800">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <span className="px-4 font-bold text-sm">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5 rotate-180" />
                            </button>
                        </div>
                    </div>
                )
            }
        </>
    );
}
