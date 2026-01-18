import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, CheckSquare, Check, ArrowLeft, Save, Filter, Loader2, AlertCircle
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';

const AssignTests: NextPageWithLayout = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    // Master Catalog Data
    const [masterTests, setMasterTests] = useState<any[]>([]);

    // Selection & Editing
    const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
    const [editedItems, setEditedItems] = useState<any>({});

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [targetChamber, setTargetChamber] = useState('Main');
    const [categoryFilter, setCategoryFilter] = useState('All');

    useEffect(() => {
        const checkAuth = () => {
            const userStr = localStorage.getItem('lab_user');
            if (!userStr) {
                router.push('');
                return;
            }
            setUser(JSON.parse(userStr));
        };
        checkAuth();
        fetchMasterCatalog();
    }, []);

    const fetchMasterCatalog = async () => {
        setLoading(true);
        try {
            const res = await apiService.read('master_tests', '1=1');
            if (res.data && Array.isArray(res.data)) {
                setMasterTests(res.data);
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to load Master Catalog");
        } finally {
            setLoading(false);
        }
    };

    const toggleSelection = (index: number) => {
        const newSet = new Set(selectedIndices);
        if (newSet.has(index)) newSet.delete(index);
        else newSet.add(index);
        setSelectedIndices(newSet);
    };

    const toggleSelectAll = () => {
        if (selectedIndices.size === filteredTests.length) {
            setSelectedIndices(new Set());
        } else {
            // Select all currently visible/filtered tests
            const visibleIndices = filteredTests.map(t => masterTests.indexOf(t));
            setSelectedIndices(new Set(visibleIndices));
        }
    };

    const handleEdit = (index: number, field: 'price' | 'turnaround', value: string) => {
        setEditedItems(prev => ({
            ...prev,
            [index]: { ...prev[index], [field]: value }
        }));
        if (!selectedIndices.has(index)) toggleSelection(index);
    };

    const [progress, setProgress] = useState({ current: 0, total: 0, success: 0, fail: 0 });
    const [isAssigning, setIsAssigning] = useState(false);

    const handleAssign = async () => {
        if (selectedIndices.size === 0) {
            toast.warning("No tests selected");
            return;
        }
        if (!targetChamber.trim()) {
            toast.warning("Please specify a Target Chamber");
            return;
        }

        const labId = user?.lab_id || user?.lab?.id || user?.id;
        if (!labId) {
            toast.error("Lab ID not found. Please relogin.");
            return;
        }

        setIsAssigning(true);
        const selectedList = Array.from(selectedIndices).map(i => ({ item: masterTests[i], index: i }));
        setProgress({ current: 0, total: selectedList.length, success: 0, fail: 0 });

        for (let i = 0; i < selectedList.length; i++) {
            const { item, index } = selectedList[i];
            const edits = editedItems[index] || {};

            const payload = {
                lab_id: labId,
                name: item.name,
                price: parseFloat(edits.price || item.price) || 0,
                turnaround_time: edits.turnaround || item.turnaround_time || '24 hrs',
                category: item.category,
                chamber: targetChamber,
                description: item.description || '',
                unit: item.unit || '',
                normal_value: item.normal_value || ''
            };

            try {
                const res = await apiService.create('lab_tests', payload);
                if (!res.err) {
                    setProgress(prev => ({ ...prev, current: i + 1, success: prev.success + 1 }));
                } else {
                    setProgress(prev => ({ ...prev, current: i + 1, fail: prev.fail + 1 }));
                }
            } catch (e) {
                setProgress(prev => ({ ...prev, current: i + 1, fail: prev.fail + 1 }));
            }
        }

        toast.success(`Assigned ${progress.success} tests successfully`);
        setTimeout(() => {
            setIsAssigning(false);
            router.push('/tests');
        }, 1500);
    };

    const filteredTests = masterTests.filter(t =>
        (categoryFilter === 'All' || t.category === categoryFilter) &&
        (t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.category.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const categories = ['All', ...Array.from(new Set(masterTests.map(t => t.category)))];

    return (
        <>
            <Head>
                <title>Assign Tests | HealthAlign Lab</title>
            </Head>

            <div className="max-w-7xl mx-auto">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <button onClick={() => router.back()} className="flex items-center text-gray-500 hover:text-gray-900 mb-2 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Tests
                        </button>
                        <h1 className="text-3xl font-black text-gray-900">Master Catalog</h1>
                        <p className="text-gray-500 mt-1">Select tests from the global catalog to add to your lab.</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                            <span className="text-xs font-bold uppercase text-gray-400">Target Chamber</span>
                            <input
                                value={targetChamber}
                                onChange={e => setTargetChamber(e.target.value)}
                                className="font-bold text-gray-900 outline-none border-b border-gray-200 focus:border-orange-500 w-40"
                                placeholder="e.g. Main"
                            />
                        </div>
                        <button
                            onClick={handleAssign}
                            disabled={selectedIndices.size === 0}
                            className="bg-orange-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50 disabled:shadow-none flex items-center gap-2"
                        >
                            <Save className="w-5 h-5" />
                            Assign ({selectedIndices.size})
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden">
                    {/* Toolbar */}
                    <div className="p-6 border-b border-gray-100 flex gap-4 items-center bg-gray-50/50">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by test name or category..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 bg-white rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-bold"
                            />
                        </div>
                        <div className="relative">
                            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <select
                                value={categoryFilter}
                                onChange={e => setCategoryFilter(e.target.value)}
                                className="pl-10 pr-8 py-4 bg-white rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-bold appearance-none min-w-[200px]"
                            >
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-400 font-black text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="p-6 w-16 text-center">
                                        <button onClick={toggleSelectAll} className="w-5 h-5 rounded border border-gray-300 flex items-center justify-center hover:border-orange-500 transition-colors bg-white">
                                            {selectedIndices.size > 0 && selectedIndices.size === filteredTests.length && <Check className="w-3 h-3 text-orange-500" />}
                                        </button>
                                    </th>
                                    <th className="p-6">Test Name</th>
                                    <th className="p-6">Category</th>
                                    <th className="p-6">Unit</th>
                                    <th className="p-6">Range</th>
                                    <th className="p-6 w-40">Your Price (₹)</th>
                                    <th className="p-6 w-40">Turnaround</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan={7} className="p-12 text-center text-gray-400 font-bold">Loading Catalog...</td></tr>
                                ) : filteredTests.length === 0 ? (
                                    <tr><td colSpan={7} className="p-12 text-center text-gray-400 font-bold">No tests found matching your filters.</td></tr>
                                ) : (
                                    filteredTests.map((test) => {
                                        const index = masterTests.indexOf(test); // Real index in master array
                                        const isSelected = selectedIndices.has(index);
                                        const edits = editedItems[index] || {};

                                        return (
                                            <tr key={test.id} className={`hover:bg-gray-50 transition-colors ${isSelected ? 'bg-orange-50/30' : ''}`}>
                                                <td className="p-6 text-center">
                                                    <button
                                                        onClick={() => toggleSelection(index)}
                                                        className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${isSelected ? 'bg-orange-500 border-orange-500' : 'bg-white border-gray-300 hover:border-orange-400'}`}
                                                    >
                                                        {isSelected && <Check className="w-3 h-3 text-white" />}
                                                    </button>
                                                </td>
                                                <td className="p-6 font-bold text-gray-900">{test.name}</td>
                                                <td className="p-6">
                                                    <span className="px-3 py-1 bg-gray-100 rounded-lg text-xs font-bold text-gray-600 uppercase">{test.category}</span>
                                                </td>
                                                <td className="p-6 text-sm font-medium text-gray-500">{test.unit || '-'}</td>
                                                <td className="p-6 text-sm font-medium text-gray-500">{test.normal_value || '-'}</td>
                                                <td className="p-6">
                                                    <input
                                                        type="number"
                                                        value={edits.price ?? test.price}
                                                        onChange={e => handleEdit(index, 'price', e.target.value)}
                                                        className={`w-full px-3 py-2 rounded-lg border focus:ring-2 focus:ring-orange-500/20 outline-none font-bold text-gray-900 ${isSelected ? 'border-orange-200 bg-white' : 'border-gray-200 bg-gray-50'}`}
                                                    />
                                                </td>
                                                <td className="p-6">
                                                    <input
                                                        type="text"
                                                        value={edits.turnaround ?? test.turnaround_time}
                                                        onChange={e => handleEdit(index, 'turnaround', e.target.value)}
                                                        className={`w-full px-3 py-2 rounded-lg border focus:ring-2 focus:ring-orange-500/20 outline-none font-medium text-gray-900 ${isSelected ? 'border-orange-200 bg-white' : 'border-gray-200 bg-gray-50'}`}
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Progress Modal */}
            <AnimatePresence>
                {isAssigning && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 max-w-md w-full shadow-2xl border border-gray-100 dark:border-gray-800 text-center"
                        >
                            <div className="mb-8 relative inline-block">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                    className="p-6 bg-orange-50 dark:bg-orange-900/20 rounded-full"
                                >
                                    <Loader2 className="w-12 h-12 text-orange-500" />
                                </motion.div>
                                <div className="absolute inset-0 flex items-center justify-center text-xs font-black text-orange-600">
                                    {Math.round((progress.current / progress.total) * 100)}%
                                </div>
                            </div>

                            <h2 className="text-2xl font-black mb-2 uppercase tracking-tight">Assigning Tests</h2>
                            <p className="text-gray-500 font-bold text-xs uppercase tracking-widest mb-8">
                                Please wait while we update your catalog
                            </p>

                            <div className="space-y-4">
                                <div className="w-full h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-orange-500"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(progress.current / progress.total) * 100}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                                    <span className="text-gray-400">Processed: {progress.current} / {progress.total}</span>
                                    <span className="text-green-500">Success: {progress.success}</span>
                                    <span className="text-red-500">Failed: {progress.fail}</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

AssignTests.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default AssignTests;
