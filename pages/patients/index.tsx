import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Search, Filter, Plus, Phone,
    Calendar, MapPin, ChevronRight, FileText,
    Activity, Loader2, ArrowLeft, MoreVertical,
    User, Trash2, Mail, FlaskConical, ChevronLeft,
    Check
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';

const LabPatients: NextPageWithLayout = () => {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [patients, setPatients] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<any>(null);

    // Pagination & Sorting States
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [sortConfig, setSortConfig] = useState<{ key: 'last_visit' | 'name', direction: 'asc' | 'desc' }>({ key: 'last_visit', direction: 'desc' });

    useEffect(() => {
        const storedUser = localStorage.getItem('lab_user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                const labId = parsedUser.lab_id || parsedUser.lab?.id || parsedUser.id;
                fetchPatients(labId);
            } catch (e) {
                console.error("Failed to parse user session");
            }
        }
    }, []);

    const fetchPatients = async (labId: any) => {
        setLoading(true);
        try {
            // Since we don't have a dedicated 'lab_patients' table yet,
            // we derive patients from 'lab_requests' associated with this lab.
            // We'll group them by phone number to avoid duplicates.
            const res = await apiService.read('lab_requests', `lab_id = ${labId}`);
            if (!res.err) {
                const data = res.data || [];
                // Group by phone
                const uniquePatients: any = {};
                data.forEach((req: any) => {
                    if (!uniquePatients[req.patient_phone]) {
                        uniquePatients[req.patient_phone] = {
                            name: req.patient_name,
                            phone: req.patient_phone,
                            requests: [],
                            last_visit: req.created_at
                        };
                    }
                    uniquePatients[req.patient_phone].requests.push(req);
                    if (new Date(req.created_at) > new Date(uniquePatients[req.patient_phone].last_visit)) {
                        uniquePatients[req.patient_phone].last_visit = req.created_at;
                    }
                });
                setPatients(Object.values(uniquePatients));
            }
        } catch (e) {
            toast.error("Failed to fetch patients");
        } finally {
            setLoading(false);
        }
    };

    // 1. Filter
    const filteredPatients = patients.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.phone.includes(searchQuery)
    );

    // 2. Sort
    const sortedPatients = [...filteredPatients].sort((a, b) => {
        if (sortConfig.key === 'name') {
            return sortConfig.direction === 'asc'
                ? a.name.localeCompare(b.name)
                : b.name.localeCompare(a.name);
        } else {
            return sortConfig.direction === 'asc'
                ? new Date(a.last_visit).getTime() - new Date(b.last_visit).getTime()
                : new Date(b.last_visit).getTime() - new Date(a.last_visit).getTime();
        }
    });

    // 3. Paginate
    const totalPages = Math.ceil(sortedPatients.length / itemsPerPage);
    const paginatedPatients = sortedPatients.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Reset page on search
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const handleSort = (key: 'last_visit' | 'name') => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
        }));
        setIsFilterOpen(false);
    };

    return (
        <>
            <Head>
                <title>Patient Management | HealthAlign Lab</title>
            </Head>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-orange-500 rounded-3xl shadow-xl shadow-orange-500/20 flex items-center justify-center">
                        <Users className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">Patients</h1>
                        <p className="text-gray-500 font-bold uppercase text-[10px] tracking-[0.2em] mt-1">Centralized Patient Registry</p>
                    </div>
                </div>
                <button
                    onClick={() => router.push('/requests/new')}
                    className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-orange-500/20 transition-all flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    New Entry
                </button>
            </div>

            {/* Search and Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="md:col-span-3 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name or phone number..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 outline-none font-bold text-sm shadow-sm focus:ring-2 focus:ring-orange-500/10 transition-all"
                    />
                </div>
                <div className="relative">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className={`w-full h-full flex items-center justify-center gap-2 px-6 py-3 border rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-sm ${isFilterOpen ? 'bg-orange-50 border-orange-500 text-orange-600' : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-500 hover:text-orange-500'}`}
                    >
                        <Filter className="w-4 h-4" />
                        Filters
                    </button>
                    <AnimatePresence>
                        {isFilterOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl z-50 p-2"
                            >
                                <p className="px-4 py-2 text-[10px] font-black uppercase text-gray-400 tracking-widest">Sort By</p>
                                <button
                                    onClick={() => handleSort('last_visit')}
                                    className="w-full text-left px-4 py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-between group"
                                >
                                    <span className={`text-xs font-bold ${sortConfig.key === 'last_visit' ? 'text-orange-600' : 'text-gray-600 dark:text-gray-300'}`}>Last Visit Date</span>
                                    {sortConfig.key === 'last_visit' && <Check className="w-3 h-3 text-orange-600" />}
                                </button>
                                <button
                                    onClick={() => handleSort('name')}
                                    className="w-full text-left px-4 py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-between group"
                                >
                                    <span className={`text-xs font-bold ${sortConfig.key === 'name' ? 'text-orange-600' : 'text-gray-600 dark:text-gray-300'}`}>Patient Name</span>
                                    {sortConfig.key === 'name' && <Check className="w-3 h-3 text-orange-600" />}
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Patients Table */}
            {loading ? (
                <div className="min-h-[40vh] flex flex-col items-center justify-center">
                    <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-4" />
                    <p className="font-bold text-gray-400 animate-pulse">Loading Registry...</p>
                </div>
            ) : filteredPatients.length > 0 ? (
                <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-gray-800">
                                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Patient Identity</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Contact Info</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Last Visit</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Total Visits</th>
                                <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedPatients.map((patient, i) => (
                                <tr
                                    key={patient.phone}
                                    onClick={() => router.push(`/patients/${patient.phone}`)}
                                    className="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer group last:border-none"
                                >
                                    <td className="p-6">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 bg-orange-50 dark:bg-orange-900/20 rounded-xl flex items-center justify-center font-black text-sm text-orange-600 shadow-sm">
                                                {patient.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-black text-sm text-gray-900 dark:text-white">{patient.name}</p>
                                                <span className="inline-flex items-center px-2 py-0.5 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded text-[8px] font-black uppercase tracking-widest mt-1">
                                                    Active
                                                </span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex items-center gap-2 text-xs font-bold text-gray-500">
                                            <Phone className="w-3 h-3 text-gray-400" />
                                            {patient.phone}
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex items-center gap-2 text-xs font-bold text-gray-500">
                                            <Calendar className="w-3 h-3 text-gray-400" />
                                            {new Date(patient.last_visit).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex items-center gap-2">
                                            <div className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs font-black text-gray-600 dark:text-gray-400">
                                                {(() => {
                                                    // Count unique visits by grouping by invoice_id or date
                                                    const visitGroups = patient.requests.reduce((acc: any, req: any) => {
                                                        const key = req.invoice_id || `${new Date(req.created_at).toDateString()}`;
                                                        if (!acc[key]) acc[key] = true;
                                                        return acc;
                                                    }, {});
                                                    return Object.keys(visitGroups).length;
                                                })()} Visits
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-6 text-right">
                                        <button className="p-2 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:bg-orange-500 hover:text-white rounded-xl transition-all opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0">
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="min-h-[40vh] bg-white dark:bg-gray-900 rounded-[3rem] border-2 border-dashed border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center text-center p-12">
                    <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                        <Users className="w-10 h-10 text-gray-300" />
                    </div>
                    <h2 className="text-2xl font-black mb-2">No patients found</h2>
                    <p className="text-gray-500 font-medium max-w-sm mx-auto mb-8">
                        Register your first patient and they will appear here in your centralized management hub.
                    </p>
                    <button
                        onClick={() => router.push('/requests/new')}
                        className="px-8 py-4 bg-orange-500 text-white rounded-2xl font-black uppercase tracking-widest text-sm"
                    >
                        Create Patient Entry
                    </button>
                </div>
            )}

            {/* Pagination Controls */}
            {!loading && sortedPatients.length > 0 && (
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-8">
                    <div className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">
                        Showing <span className="text-gray-900 dark:text-white">{(currentPage - 1) * itemsPerPage + 1}</span> - <span className="text-gray-900 dark:text-white">{Math.min(currentPage * itemsPerPage, sortedPatients.length)}</span> of <span className="text-gray-900 dark:text-white">{sortedPatients.length}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(p => p - 1)}
                            className="p-3 bg-white dark:bg-gray-900 text-gray-500 rounded-xl hover:bg-orange-50 hover:text-orange-600 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-gray-500 transition-colors shadow-sm border border-gray-100 dark:border-gray-800"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <div className="px-4 py-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 text-xs font-black text-gray-900 dark:text-white shadow-sm">
                            Page {currentPage} / {totalPages}
                        </div>
                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(p => p + 1)}
                            className="p-3 bg-white dark:bg-gray-900 text-gray-500 rounded-xl hover:bg-orange-50 hover:text-orange-600 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-gray-500 transition-colors shadow-sm border border-gray-100 dark:border-gray-800"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

LabPatients.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default LabPatients;
