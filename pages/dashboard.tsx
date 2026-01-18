import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import {
    Activity, FlaskConical, Users, Clock,
    LogOut, Settings, Bell, ChevronRight,
    FileText, Plus, CheckCircle, TrendingUp,
    Calendar, DollarSign, Search, ArrowRight
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import LabLayout from '@/components/lab/LabLayout';
import { formatCurrency } from '@/utils/formatters';
import Link from 'next/link';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';

const LabDashboard: NextPageWithLayout = () => {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [recentRequests, setRecentRequests] = useState<any[]>([]);
    const [stats, setStats] = useState({
        pendingSamples: 0,
        samplesCollected: 0,
        processing: 0,
        completed: 0,
        todayPatients: 0,
        totalRevenue: 0,
        monthlyRevenue: 0,
        todayRevenue: 0
    });

    useEffect(() => {
        const storedUser = localStorage.getItem('lab_user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                const labId = parsedUser.lab_id || parsedUser.lab?.id || parsedUser.id;
                fetchDashboardData(labId);
            } catch (e) {
                console.error("Failed to parse user session");
            } finally {
                setLoading(false);
            }
        }
    }, [router]);

    const fetchDashboardData = async (labId: number) => {
        try {
            const requestsRes = await apiService.read('lab_requests', `lab_id = ${labId}`);
            if (!requestsRes.err) {
                const data = requestsRes.data || [];

                // Sort by date desc
                const sortedData = [...data].sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
                setRecentRequests(sortedData.slice(0, 5));

                // Status Counts
                const pendingSamples = data.filter((r: any) => r.status === 'pending_sample' || r.status === 'pending').length;
                const samplesCollected = data.filter((r: any) => r.status === 'sample_collected').length;
                const processing = data.filter((r: any) => r.status === 'processing').length;
                const completed = data.filter((r: any) => r.status === 'completed').length;

                // Time-based Stats
                const today = new Date().toLocaleDateString();
                const currentMonth = new Date().getMonth();
                const currentYear = new Date().getFullYear();

                const todayCount = data.filter((r: any) => new Date(r.created_at).toLocaleDateString() === today).length;

                let totalRev = 0;
                let monthlyRev = 0;
                let todayRev = 0;

                data.forEach((r: any) => {
                    const amount = Number(r.total_amount) || 0;
                    const rDate = new Date(r.created_at);

                    totalRev += amount;

                    if (rDate.getMonth() === currentMonth && rDate.getFullYear() === currentYear) {
                        monthlyRev += amount;
                    }
                    if (rDate.toLocaleDateString() === today) {
                        todayRev += amount;
                    }
                });

                setStats({
                    pendingSamples,
                    samplesCollected,
                    processing,
                    completed,
                    todayPatients: todayCount,
                    totalRevenue: totalRev,
                    monthlyRevenue: monthlyRev,
                    todayRevenue: todayRev
                });
            }
        } catch (error) {
            console.error('Failed to fetch lab stats:', error);
        }
    };

    if (loading) return null;

    return (
        <>
            <Head>
                <title>Lab Dashboard | Health Align</title>
            </Head>

            <div className="space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-gray-100 dark:border-gray-800">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3 mb-1">
                            <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full text-[10px] font-black uppercase tracking-widest">
                                Online
                            </span>
                            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                                {user?.lab?.name || 'Diagnostic Center'}
                            </span>
                        </div>
                        <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">
                            Welcome, <span className="text-orange-500">{user?.name}</span>
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 font-medium">
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button onClick={() => router.push('/requests/new')} className="flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all">
                            <Plus className="w-4 h-4" />
                            New Patient
                        </button>
                    </div>
                </div>

                {/* Primary Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'Today\'s Patients', value: stats.todayPatients, icon: Users, color: 'blue', sub: 'New entries' },
                        { label: 'Samples Pending', value: stats.pendingSamples, icon: FlaskConical, color: 'orange', sub: 'Action required' },
                        { label: 'Reports Pending', value: stats.processing, icon: Activity, color: 'purple', sub: 'Processing' },
                        { label: 'Today\'s Revenue', value: stats.todayRevenue, icon: DollarSign, color: 'emerald', isCurrency: true, sub: 'Estimated' },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-100/50 dark:shadow-none"
                        >
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 bg-${stat.color}-50 dark:bg-${stat.color}-900/20`}>
                                <stat.icon className={`w-6 h-6 text-${stat.color}-500`} />
                            </div>
                            <h3 className="text-3xl font-black mb-1 text-gray-900 dark:text-white leading-none">
                                {stat.isCurrency ? formatCurrency(stat.value).replace('.00', '') : stat.value}
                            </h3>
                            <div className="flex justify-between items-end">
                                <p className="text-[10px] font-black text-gray-700 dark:text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                <span className={`text-[9px] font-bold px-2 py-1 rounded bg-${stat.color}-100 dark:bg-${stat.color}-900/30 text-${stat.color}-600 dark:text-${stat.color}-400`}>
                                    {stat.sub}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content Area */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Workload Distribution */}
                        <section className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 md:p-10 border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-100/50 dark:shadow-none">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-black tracking-tight">Workload Overview</h2>
                                <button onClick={() => router.push('/requests')} className="text-orange-500 font-bold text-xs uppercase tracking-widest hover:underline">View All</button>
                            </div>

                            <div className="grid grid-cols-3 gap-6 mb-8 text-center">
                                <div className="p-6 bg-orange-50 dark:bg-orange-900/10 rounded-3xl border border-orange-100 dark:border-orange-900/20">
                                    <span className="block text-3xl font-black text-orange-500 mb-1">{stats.pendingSamples}</span>
                                    <span className="text-[9px] font-black uppercase text-orange-900/60 dark:text-orange-200 tracking-widest">To Collect</span>
                                </div>
                                <div className="p-6 bg-purple-50 dark:bg-purple-900/10 rounded-3xl border border-purple-100 dark:border-purple-900/20">
                                    <span className="block text-3xl font-black text-purple-500 mb-1">{stats.processing}</span>
                                    <span className="text-[9px] font-black uppercase text-purple-900/60 dark:text-purple-200 tracking-widest">In Lab</span>
                                </div>
                                <div className="p-6 bg-emerald-50 dark:bg-emerald-900/10 rounded-3xl border border-emerald-100 dark:border-emerald-900/20">
                                    <span className="block text-3xl font-black text-emerald-500 mb-1">{stats.completed}</span>
                                    <span className="text-[9px] font-black uppercase text-emerald-900/60 dark:text-emerald-200 tracking-widest">Completed</span>
                                </div>
                            </div>

                            <div className="w-full h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden flex">
                                <div style={{ width: `${(stats.pendingSamples / (stats.todayPatients || 1)) * 100}%` }} className="h-full bg-orange-500" />
                                <div style={{ width: `${(stats.processing / (stats.todayPatients || 1)) * 100}%` }} className="h-full bg-purple-500" />
                                <div style={{ width: `${(stats.completed / (stats.todayPatients || 1)) * 100}%` }} className="h-full bg-emerald-500" />
                            </div>
                            <div className="flex justify-between mt-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                                <span>Pending</span>
                                <span>Processing</span>
                                <span>Ready</span>
                            </div>
                        </section>

                        {/* Recent Requests Table */}
                        <section className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 md:p-10 border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-100/50 dark:shadow-none min-h-[400px]">
                            <h2 className="text-2xl font-black tracking-tight mb-8">Recent Requests</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="border-b border-gray-100 dark:border-gray-800">
                                        <tr>
                                            <th className="text-left text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4 pl-4">Patient</th>
                                            <th className="text-left text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4">Tests</th>
                                            <th className="text-left text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4">Status</th>
                                            <th className="text-right text-[9px] font-black text-gray-400 uppercase tracking-widest pb-4 pr-4">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
                                        {recentRequests.map((req) => (
                                            <tr key={req.id} className="group hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                                <td className="py-4 pl-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-gray-500">
                                                            {req.patient_name?.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-sm text-gray-900 dark:text-white">{req.patient_name}</p>
                                                            <p className="text-xs text-gray-400">{req.patient_phone}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4 font-medium text-sm text-gray-600 dark:text-gray-300">
                                                    {req.test_names?.substring(0, 30)}{req.test_names?.length > 30 ? '...' : ''}
                                                </td>
                                                <td className="py-4">
                                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${req.status === 'completed' ? 'bg-emerald-100 text-emerald-600' :
                                                        req.status === 'processing' ? 'bg-purple-100 text-purple-600' :
                                                            'bg-orange-100 text-orange-600'
                                                        }`}>
                                                        {req.status?.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className="py-4 pr-4 text-right">
                                                    <button onClick={() => router.push(`/requests/${req.id}`)} className="p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm hover:border-orange-500 group-hover:scale-110 transition-all">
                                                        <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-orange-500" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {recentRequests.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="py-8 text-center text-gray-400 text-sm font-medium italic">No recent requests found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>

                    {/* Sidebar Stats */}
                    <div className="space-y-6">
                        {/* Revenue Card */}
                        <section className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900 rounded-[2.5rem] p-8 text-white shadow-xl shadow-gray-500/20">
                            <h3 className="text-xl font-black mb-1">Total Revenue</h3>
                            <p className="text-gray-400 text-sm mb-8 font-medium">Monthly performance</p>

                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <span className="text-3xl font-black">{formatCurrency(stats.monthlyRevenue).replace('.00', '')}</span>
                                        <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">This Month</span>
                                    </div>
                                    <div className="w-1 h-12 bg-white/10 rounded-full" />
                                    <div className="space-y-1 text-right">
                                        <span className="text-2xl font-black text-gray-400">{formatCurrency(stats.totalRevenue).replace('.00', '')}</span>
                                        <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">Lifetime</span>
                                    </div>
                                </div>

                                <button onClick={() => router.push('/revenue')} className="w-full py-4 bg-white/10 backdrop-blur-sm border border-white/10 text-white font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-white hover:text-gray-900 transition-all">
                                    View Report
                                </button>
                            </div>
                        </section>

                        {/* Quick Actions Actions */}
                        <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-100/50 dark:shadow-none">
                            <h2 className="text-xl font-bold mb-6">Quick Menu</h2>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Directory', icon: Users, route: '/patients', color: 'blue' },
                                    { label: 'Catalog', icon: FileText, route: '/tests', color: 'purple' },
                                    { label: 'Requests', icon: Activity, route: '/requests', color: 'orange' },
                                    { label: 'Settings', icon: Settings, route: '/settings', color: 'gray' },
                                ].map((action, i) => (
                                    <button
                                        key={i}
                                        onClick={() => router.push(action.route)}
                                        className="flex flex-col items-center justify-center p-5 bg-gray-50 dark:bg-gray-800/50 rounded-[2rem] hover:bg-white dark:hover:bg-gray-800 hover:shadow-lg transition-all border border-transparent hover:border-gray-100 dark:hover:border-gray-700 group"
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-${action.color}-100 dark:bg-${action.color}-900/30 group-hover:scale-110 transition-transform`}>
                                            <action.icon className={`w-4 h-4 text-${action.color}-600 dark:text-${action.color}-400`} />
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-900 dark:text-white">{action.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

LabDashboard.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default LabDashboard;
