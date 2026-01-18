import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FlaskConical, Plus, Search, Edit2, Trash2,
    Save, X, ChevronLeft, IndianRupee, Clock,
    FileText, AlertCircle, Upload, CheckSquare, Check
} from 'lucide-react';



import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { formatCurrency } from '@/utils/formatters';

const LabTests: NextPageWithLayout = () => {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [tests, setTests] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);


    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(15);
    const [selectedChamber, setSelectedChamber] = useState('All');

    // Form State
    const [formData, setFormData] = useState({
        id: null,
        name: '',
        price: '',
        turnaround_time: '',
        description: '',
        category: 'Pathology',
        chamber: 'Main'
    });


    useEffect(() => {
        const storedUser = localStorage.getItem('lab_user');
        if (!storedUser) {
            router.push('');
            return;
        }
        try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            fetchTests(parsedUser.lab_id || parsedUser.lab?.id || parsedUser.id);
        } catch (e) {
            router.push('');
        }
    }, []);

    const fetchTests = async (labId: any) => {
        setLoading(true);
        try {
            const res = await apiService.read('lab_tests', `lab_id = ${labId}`);
            if (!res.err) {
                setTests(res.data || []);
            }
        } catch (error) {
            toast.error("Failed to load tests");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // Using correct lab_id based on user context
            const labId = user.lab_id || user.lab?.id || user.id;

            const payload = {
                lab_id: labId,
                name: formData.name,
                price: parseFloat(formData.price),
                turnaround_time: formData.turnaround_time,
                description: formData.description,
                category: formData.category,
                chamber: formData.chamber || 'Main'
            };

            if (formData.id) {
                // Update
                const res = await apiService.update('lab_tests', `id=${formData.id}`, payload);
                if (!res.err) {
                    toast.success("Test updated successfully");
                    fetchTests(labId);
                    handleCloseModal();
                } else {
                    toast.error(res.msg || "Update failed");
                }
            } else {
                // Create
                const res = await apiService.create('lab_tests', payload);
                if (!res.err) {
                    toast.success("Test added successfully");
                    fetchTests(labId);
                    handleCloseModal();
                } else {
                    toast.error(res.msg || "Creation failed");
                }
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: any) => {
        if (!confirm("Are you sure you want to delete this test?")) return;
        try {
            const res = await apiService.delete('lab_tests', `id=${id}`);
            if (!res.err) {
                toast.success("Test deleted");
                setTests(tests.filter(t => t.id !== id));
            } else {
                toast.error("Delete failed");
            }
        } catch (error) {
            toast.error("Delete failed");
        }
    };





    const handleEdit = (test: any) => {
        setFormData({
            id: test.id,
            name: test.name,
            price: test.price,
            turnaround_time: test.turnaround_time || '',
            description: test.description || '',
            category: test.category || 'Pathology',
            chamber: test.chamber || 'Main'
        });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({
            id: null,
            name: '',
            price: '',
            turnaround_time: '',
            description: '',
            category: 'Pathology',
            chamber: 'Main'
        });
    };

    const filteredTests = tests.filter(test =>
        (selectedChamber === 'All' || (test.chamber || 'Main') === selectedChamber) &&
        (test.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            test.category?.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    // Get unique chambers for filter
    const uniqueChambers = ['All', ...Array.from(new Set(tests.map(t => t.chamber || 'Main')))];


    // Pagination Logic
    const totalPages = Math.ceil(filteredTests.length / itemsPerPage);
    const paginatedTests = filteredTests.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Reset to page 1 when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, itemsPerPage]);


    if (loading && !user) return (
        <>
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        </>
    );

    return (
        <>
            <Head>
                <title>Test Catalog | Lab Portal</title>
            </Head>

            {/* Note: Navbar removed as it is now in LabLayout */}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-black mb-2">Manage Tests</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">Add or edit diagnostic tests offered by your lab.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-gray-900 hover:bg-black text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 shadow-xl transition-all hover:scale-105 active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Add Test</span>
                    </button>
                    <Link
                        href="/tests/assign"
                        className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 shadow-lg shadow-orange-500/20 transition-all hover:scale-105 active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Assign Tests</span>
                    </Link>
                </div>
            </div>

            {/* Search */}
            <div className="flex gap-4 items-center flex-1 max-w-2xl">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search tests..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 focus:ring-2 focus:ring-orange-500/20 outline-none font-medium transition-all shadow-sm"
                    />
                </div>
                <select
                    value={selectedChamber}
                    onChange={(e) => setSelectedChamber(e.target.value)}
                    className="px-6 py-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 outline-none font-bold focus:ring-2 focus:ring-orange-500/20 shadow-sm appearance-none"
                >
                    {uniqueChambers.map(c => (
                        <option key={c} value={c}>{c} Chamber</option>
                    ))}
                </select>
            </div>


            {/* Test List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <AnimatePresence>
                    {paginatedTests.map((test) => (
                        <motion.div
                            key={test.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-xl group hover:border-orange-500/20 transition-all relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-br-xl text-[10px] font-black uppercase text-gray-500">
                                {test.chamber || 'Main'}
                            </div>
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-orange-50 dark:bg-orange-900/10 rounded-xl">
                                    <FlaskConical className="w-6 h-6 text-orange-500" />
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleEdit(test)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-blue-500">
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(test.id)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-red-500">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <h3 className="text-xl font-bold mb-2">{test.name}</h3>
                            <div className="flex items-center gap-2 mb-4">
                                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-[10px] font-black uppercase text-gray-500">
                                    {test.category || 'General'}
                                </span>
                                {test.turnaround_time && (
                                    <span className="flex items-center gap-1 text-xs text-gray-400 font-medium">
                                        <Clock className="w-3 h-3" />
                                        {test.turnaround_time}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-baseline gap-1 text-orange-600 dark:text-orange-400">
                                <span className="text-2xl font-black">{formatCurrency(test.price)}</span>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Pagination Controls */}
            {
                filteredTests.length > 0 && (
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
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
                                <option value={500}>500</option>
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

            {
                filteredTests.length === 0 && !loading && (
                    <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
                        <FlaskConical className="w-16 h-16 mb-4 opacity-20" />
                        <p className="font-bold text-lg">No tests found</p>
                        <p className="text-sm">Add your first diagnostic test to get started.</p>
                    </div>
                )
            }


            {/* Add/Edit Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                            onClick={handleCloseModal}
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 100, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 100, scale: 0.95 }}
                            className="fixed inset-x-4 bottom-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[500px] bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 z-50 shadow-2xl overflow-y-auto max-h-[90vh]"
                        >
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-2xl font-black">{formData.id ? 'Edit Test' : 'Add Test'}</h2>
                                <button onClick={handleCloseModal} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>

                            <form onSubmit={handleSave} className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Test Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/20"
                                        placeholder="e.g. Complete Blood Count"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Price (₹)</label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.price}
                                            onChange={e => setFormData({ ...formData, price: e.target.value })}
                                            className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/20"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Time</label>
                                        <input
                                            type="text"
                                            value={formData.turnaround_time}
                                            onChange={e => setFormData({ ...formData, turnaround_time: e.target.value })}
                                            className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/20"
                                            placeholder="e.g. 24 Hours"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Category</label>
                                    <select
                                        value={formData.category}
                                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/20 appearance-none"
                                    >
                                        <option>Pathology</option>
                                        <option>Radiology</option>
                                        <option>Cardiology</option>
                                        <option>Microbiology</option>
                                        <option>Biochemistry</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Chamber</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.chamber}
                                        onChange={e => setFormData({ ...formData, chamber: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/20"
                                        placeholder="e.g. Main, Branch A"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Description</label>
                                    <textarea
                                        rows={3}
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-medium focus:ring-2 focus:ring-orange-500/20 resize-none"
                                        placeholder="Optional test details..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-orange-500/20 transition-all disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Saving...' : 'Save Test'}
                                </button>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

        </>
    );
};

LabTests.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default LabTests;
