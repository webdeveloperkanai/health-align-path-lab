import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import {
    DollarSign, Calendar, TrendingUp, Users,
    FileText, Download, Printer, ArrowLeft,
    Filter, ChevronDown, CheckCircle, Clock
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { formatCurrency } from '@/utils/formatters';

const LabRevenue: NextPageWithLayout = () => {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [allRequests, setAllRequests] = useState<any[]>([]);
    const [filteredTransactions, setFilteredTransactions] = useState<any[]>([]);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        monthlyRevenue: 0,
        todayRevenue: 0,
        averagePerPatient: 0
    });
    const [filter, setFilter] = useState('all'); // all, this_month, today
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        const storedUser = localStorage.getItem('lab_user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                const labId = parsedUser.lab_id || parsedUser.lab?.id || parsedUser.id;
                fetchRevenueData(labId);
            } catch (e) {
                console.error("Failed to parse user session");
            } finally {
                setLoading(false);
            }
        }
    }, [router]);

    const fetchRevenueData = async (labId: number) => {
        try {
            // Fetch Transactions (Invoices)
            const transRes = await apiService.read('lab_transactions', `lab_id = ${labId}`);

            // Fetch Requests (Line Items) for details and printing
            const reqRes = await apiService.read('lab_requests', `lab_id = ${labId}`);

            if (!transRes.err) {
                const transData = transRes.data || [];
                const reqData = reqRes.data || [];
                setAllRequests(reqData);

                // Deduplicate transactions by invoice_id
                // Use a Map to keep only the first occurrence of each invoice_id
                const uniqueTransMap = new Map();
                transData.forEach((t: any) => {
                    if (t.invoice_id && !uniqueTransMap.has(t.invoice_id)) {
                        uniqueTransMap.set(t.invoice_id, t);
                    } else if (!t.invoice_id) {
                        // If no invoice_id, use unique ID or keep it (unlikely to cause the specific 'duplicate invoice' issue)
                        uniqueTransMap.set(t.id, t);
                    }
                });
                const uniqueTrans = Array.from(uniqueTransMap.values());

                // Sort by newest first
                const sortedTrans = [...uniqueTrans].sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

                // Enrich transactions with test names from requests and RECALCULATE total amount
                const enrichedTrans = sortedTrans.map(t => {
                    const relatedReqs = reqData.filter((r: any) => r.invoice_id === t.invoice_id);
                    const testNames = relatedReqs.map((r: any) => r.test_name).join(', ');
                    const testCount = relatedReqs.length;

                    // Recalculate total_amount from line items to fix corrupted DB data
                    // Some transactions have concatenated strings like "100120150" instead of sum
                    const safeTotal = relatedReqs.reduce((sum: number, r: any) => {
                        const price = parseFloat(r.total_amount || r.price || '0');
                        return sum + (isNaN(price) ? 0 : price);
                    }, 0);

                    // Use safeTotal if t.total_amount is suspicious (e.g. > 100000) or just use it always for consistency
                    // Let's use safeTotal always if items exist
                    const finalAmount = safeTotal > 0 ? safeTotal : (Number(t.total_amount) || 0);

                    return { ...t, test_names: testNames, total_tests: testCount, total_amount: finalAmount };
                });

                setTransactions(enrichedTrans);
                setFilteredTransactions(enrichedTrans);

                // Calculate Stats from Transactions
                const today = new Date().toLocaleDateString();
                const currentMonth = new Date().getMonth();
                const currentYear = new Date().getFullYear();

                let total = 0;
                let monthly = 0;
                let todayRev = 0;
                const patients = new Set();

                enrichedTrans.forEach((t: any) => {
                    const amount = Number(t.total_amount) || 0;
                    const tDate = new Date(t.created_at);

                    total += amount;

                    if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
                        monthly += amount;
                    }
                    if (tDate.toLocaleDateString() === today) {
                        todayRev += amount;
                    }
                    if (t.patient_name) patients.add(t.patient_name);
                });

                setStats({
                    totalRevenue: total,
                    monthlyRevenue: monthly,
                    todayRevenue: todayRev,
                    averagePerPatient: patients.size > 0 ? total / patients.size : 0
                });
            }
        } catch (error) {
            console.error('Failed to fetch revenue data:', error);
        }
    };

    const handleFilterChange = (newFilter: string) => {
        setFilter(newFilter);
        setCurrentPage(1); // Reset to first page on filter change
        if (newFilter === 'all') {
            setFilteredTransactions(transactions);
        } else if (newFilter === 'this_month') {
            const currentMonth = new Date().getMonth();
            const currentYear = new Date().getFullYear();
            setFilteredTransactions(transactions.filter(t => {
                const d = new Date(t.created_at);
                return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            }));
        } else if (newFilter === 'today') {
            const today = new Date().toLocaleDateString();
            setFilteredTransactions(transactions.filter(t => new Date(t.created_at).toLocaleDateString() === today));
        }
    };

    const [printingInvoice, setPrintingInvoice] = useState<any>(null);

    const handlePrintInvoice = (invoiceId: string) => {
        const transaction = transactions.find(t => t.invoice_id === invoiceId);
        if (!transaction) return;

        // Set the invoice to be printed and trigger print
        setPrintingInvoice(transaction);
        // Small timeout to allow state update and DOM render before printing
        setTimeout(() => {
            window.print();
        }, 100);
    };

    // Clear printing selection after print (optional, but good for cleanup)
    useEffect(() => {
        const afterPrint = () => setPrintingInvoice(null);
        window.addEventListener('afterprint', afterPrint);
        return () => window.removeEventListener('afterprint', afterPrint);
    }, []);

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentTransactions = filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
    if (loading) return null;

    return (
        <>
            <Head>
                <title>Transaction History | Health Align</title>
            </Head>

            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-100 dark:border-gray-800">
                    <div>
                        <button
                            onClick={() => router.back()}
                            className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors mb-2 text-sm font-bold"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to Dashboard
                        </button>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Transaction <span className="text-emerald-500">History</span></h1>
                        <p className="text-gray-500 font-medium">Track your lab's financial records and invoices</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => window.print()}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                        >
                            <Printer className="w-4 h-4" />
                            Print Report
                        </button>
                        <button className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20">
                            <Download className="w-4 h-4" />
                            Export CSV
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'Total Revenue', value: stats.totalRevenue, icon: DollarSign, color: 'emerald', sub: 'Lifetime Earnings' },
                        { label: 'This Month', value: stats.monthlyRevenue, icon: Calendar, color: 'blue', sub: 'Current Period' },
                        { label: 'Today\'s Income', value: stats.todayRevenue, icon: TrendingUp, color: 'orange', sub: 'Daily Performance' },
                        { label: 'Avg. Per Patient', value: stats.averagePerPatient, icon: Users, color: 'purple', sub: 'Patient Value' },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-100/50 dark:shadow-none"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-2xl bg-${stat.color}-50 dark:bg-${stat.color}-900/20`}>
                                    <stat.icon className={`w-6 h-6 text-${stat.color}-500`} />
                                </div>
                                <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest bg-${stat.color}-50 text-${stat.color}-600 dark:bg-${stat.color}-900/30 dark:text-${stat.color}-400`}>
                                    {stat.color === 'emerald' ? '+12%' : 'Active'}
                                </span>
                            </div>
                            <h3 className="text-2xl font-black mb-1 text-gray-900 dark:text-white">
                                {formatCurrency(stat.value).replace('.00', '')}
                            </h3>
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{stat.sub}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2">
                    {['all', 'this_month', 'today'].map((f) => (
                        <button
                            key={f}
                            onClick={() => handleFilterChange(f)}
                            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all ${filter === f
                                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-lg'
                                : 'bg-white dark:bg-gray-900 text-gray-500 border border-gray-100 dark:border-gray-800 hover:border-gray-300'
                                }`}
                        >
                            {f.replace('_', ' ')}
                        </button>
                    ))}
                </div>

                {/* Transactions Table */}
                <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-100/50 dark:shadow-none">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-black tracking-tight">Transaction History</h2>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{filteredTransactions.length} Records</span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-gray-800">
                                    <th className="text-left text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4 pl-4">Date & Invoice</th>
                                    <th className="text-left text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4">Patient Details</th>
                                    <th className="text-left text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4">Services</th>
                                    <th className="text-right text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4">Amount</th>
                                    <th className="text-center text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4 pr-4">Status</th>
                                    <th className="text-right text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4 pr-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
                                {currentTransactions.map((t) => (
                                    <tr key={t.id} className="group hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="py-4 pl-4">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-sm text-gray-900 dark:text-white">
                                                    {new Date(t.created_at).toLocaleDateString()}
                                                </span>
                                                <span className="text-[10px] font-mono text-gray-400 uppercase">
                                                    #{t.invoice_id || `REQ-${t.id}`}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xs font-bold text-gray-500">
                                                    {t.patient_name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm text-gray-700 dark:text-gray-200">{t.patient_name}</p>
                                                    <p className="text-[10px] text-gray-400">{t.patient_phone}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <p className="text-xs font-medium text-gray-600 dark:text-gray-300 max-w-[200px] truncate">
                                                {t.test_names || 'Unknown Tests'}
                                            </p>
                                            <p className="text-[10px] text-gray-400">{t.total_tests || 1} items</p>
                                        </td>
                                        <td className="py-4 text-right">
                                            <span className="font-black text-sm text-gray-900 dark:text-white block">
                                                {formatCurrency(t.total_amount).replace('.00', '')}
                                            </span>
                                        </td>
                                        <td className="py-4 pr-4 text-center">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${t.status === 'completed' ? 'bg-emerald-100 text-emerald-600' :
                                                t.status === 'pending_sample' ? 'bg-orange-100 text-orange-600' :
                                                    'bg-blue-100 text-blue-600'
                                                }`}>
                                                {t.status === 'completed' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                {t.status === 'completed' ? 'Paid' : 'Pending'}
                                            </span>
                                        </td>
                                        <td className="py-4 pr-4 text-right">
                                            <button
                                                onClick={() => handlePrintInvoice(t.invoice_id)}
                                                className="p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-xl text-gray-500 transition-colors"
                                                title="Print Invoice"
                                            >
                                                <Printer className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {filteredTransactions.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-gray-400 text-sm font-medium italic">
                                            No revenue records found for this period.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Controls */}
                    {filteredTransactions.length > itemsPerPage && (
                        <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-6 mt-6">
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                                Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredTransactions.length)} of {filteredTransactions.length}
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => paginate(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="px-4 py-2 text-xs font-bold rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-50 hover:bg-gray-100 transition-colors"
                                >
                                    Previous
                                </button>
                                <div className="flex gap-1">
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        let p = i + 1;
                                        if (totalPages > 5 && currentPage > 3) {
                                            p = currentPage - 2 + i;
                                        }
                                        if (p > totalPages) return null;

                                        return (
                                            <button
                                                key={p}
                                                onClick={() => paginate(p)}
                                                className={`w-8 h-8 rounded-xl text-xs font-black transition-colors ${currentPage === p
                                                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                                                    : 'bg-transparent text-gray-500 hover:bg-gray-50'
                                                    }`}
                                            >
                                                {p}
                                            </button>
                                        );
                                    })}
                                </div>
                                <button
                                    onClick={() => paginate(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="px-4 py-2 text-xs font-bold rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-50 hover:bg-gray-100 transition-colors"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Print-only Invoice Template */}
                {printingInvoice && (
                    <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-8">
                        <div className="border-b-2 border-dashed border-gray-300 pb-4 mb-4 text-black">
                            <h1 className="text-2xl font-black mb-1">INVOICE</h1>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold">Date: {new Date(printingInvoice.created_at).toLocaleDateString()}</p>
                                    <p className="font-bold">Invoice #: {printingInvoice.invoice_id}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-lg">{printingInvoice.patient_name}</p>
                                    <p className="text-sm">{printingInvoice.patient_phone}</p>
                                </div>
                            </div>
                        </div>
                        <table className="w-full mb-6 text-black">
                            <thead>
                                <tr className="border-b border-black">
                                    <th className="text-left py-2 font-bold">Test Name</th>
                                    <th className="text-right py-2 font-bold">Price</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allRequests
                                    .filter(r => r.invoice_id === printingInvoice.invoice_id)
                                    .map((item: any, idx: number) => (
                                        <tr key={idx}>
                                            <td className="py-2">{item.test_name}</td>
                                            <td className="text-right py-2">{formatCurrency(item.total_amount || item.price)}</td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                        <div className="flex justify-end border-t-2 border-dashed border-gray-300 pt-4 text-black">
                            <div className="w-1/2">
                                <div className="flex justify-between font-bold text-xl">
                                    <span>Total</span>
                                    <span>{formatCurrency(printingInvoice.total_amount)}</span>
                                </div>
                            </div>
                        </div>
                        <div className="mt-12 text-center text-sm font-bold text-gray-500">
                            Thank you for your business!
                        </div>
                        <style jsx global>{`
                            @media print {
                                body {
                                    background-color: white !important;
                                    color: black !important;
                                }
                                body * {
                                    visibility: hidden;
                                }
                                .print\:block, .print\:block * {
                                    visibility: visible;
                                }
                                .print\:block {
                                    position: fixed !important;
                                    left: 0;
                                    top: 0;
                                    width: 100vw !important;
                                    height: 100vh !important;
                                    background: white !important;
                                    z-index: 99999;
                                    margin: 0 !important;
                                    padding: 2cm !important;
                                }
                                @page {
                                    size: auto;
                                    margin: 0;
                                }
                            }
                        `}</style>
                    </div>
                )}
            </div>
        </>
    );
};

LabRevenue.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default LabRevenue;
