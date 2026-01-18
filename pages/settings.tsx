import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Save, Building2, MapPin, Phone, User,
    FileText, Shield, Layout, ChevronRight, Check, Percent, CreditCard
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { REPORT_FORMAT_NAMES, ReportFormat } from '@/utils/report_formats';

type TabType = 'profile' | 'pathologist' | 'report' | 'finance';

const LabSettings: NextPageWithLayout = () => {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>('profile');

    const [labData, setLabData] = useState({
        name: '',
        phone: '',
        address: '',
        city: '',
        description: '',
        pathologist_name: '',
        pathologist_reg: '',
        pathologist_desig: '',
        report_format: 'classic_medical' as ReportFormat,
        logo_url: '',
        tax_enabled: false,
        tax_name: 'GST',
        tax_percentage: '0'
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
            fetchLabDetails(parsedUser.lab_id || parsedUser.lab?.id);
        } catch (e) {
            router.push('');
        }
    }, [router]);

    const fetchLabDetails = async (labId: any) => {
        if (!labId) return;
        setLoading(true);
        try {
            const res = await apiService.read('labs', `id = ${labId}`);
            if (!res.err && res.data && res.data.length > 0) {
                const lab = res.data[0];
                setLabData({
                    name: lab.name || '',
                    phone: lab.phone || '',
                    address: lab.address || '',
                    city: lab.city || '',
                    description: lab.description || '',
                    pathologist_name: lab.pathologist_name || '',
                    pathologist_reg: lab.pathologist_reg || '',
                    pathologist_desig: lab.pathologist_desig || '',
                    report_format: (lab.report_format || 'classic_medical') as ReportFormat,
                    logo_url: lab.logo_url || '',
                    tax_enabled: lab.tax_enabled === 1 || lab.tax_enabled === true || false,
                    tax_name: lab.tax_name || 'GST',
                    tax_percentage: lab.tax_percentage?.toString() || '0'
                });
            }
        } catch (error) {
            console.error("Failed to fetch lab details:", error);
            toast.error("Failed to load settings");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setLabData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!user?.lab_id && !user?.lab?.id) {
            toast.error("Lab session not found");
            return;
        }

        // Validation for Tax
        const taxPercent = parseFloat(labData.tax_percentage);
        if (labData.tax_enabled && (isNaN(taxPercent) || taxPercent < 0 || taxPercent > 100)) {
            toast.error("Tax percentage must be between 0 and 100");
            return;
        }

        setIsSaving(true);
        try {
            const labId = user.lab_id || user.lab?.id;

            // Prepare payload with database-friendly types
            const payload = {
                ...labData,
                tax_enabled: labData.tax_enabled ? 1 : 0,
                tax_percentage: taxPercent || 0
            };

            const res = await apiService.update('labs', `id=${labId}`, payload);
            if (!res.err) {
                toast.success("Settings updated successfully");

                // Update local storage for immediate UI reflect in other pages
                const storedUser = JSON.parse(localStorage.getItem('lab_user') || '{}');
                const updatedUser = {
                    ...storedUser,
                    lab: { ...storedUser.lab, ...labData }
                };
                localStorage.setItem('lab_user', JSON.stringify(updatedUser));

                // Refresh local state to ensure it matches payload types if needed
                setLabData(prev => ({
                    ...prev,
                    tax_percentage: taxPercent.toString()
                }));
            } else {
                toast.error(res.msg || "Failed to update settings");
            }
        } catch (error) {
            console.error("Save error:", error);
            toast.error("Something went wrong");
        } finally {
            setIsSaving(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Lab Profile', icon: Building2, color: 'text-orange-500', bg: 'bg-orange-50' },
        { id: 'pathologist', label: 'Pathologist Info', icon: Shield, color: 'text-blue-500', bg: 'bg-blue-50' },
        { id: 'report', label: 'Report Format', icon: Layout, color: 'text-purple-500', bg: 'bg-purple-50' },
        { id: 'finance', label: 'Finance & Tax', icon: FileText, color: 'text-green-500', bg: 'bg-green-50' },
    ];

    if (loading) return (
        <div className="min-h-[400px] flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
    );

    return (
        <>
            <Head>
                <title>Settings | Lab Portal</title>
            </Head>

            <div className="pb-20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <h1 className="text-4xl font-black mb-2 tracking-tight uppercase">Settings</h1>
                        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Configure your lab identity & preferences</p>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-2 hover:bg-black transition-all shadow-xl disabled:opacity-50 active:scale-95"
                    >
                        {isSaving ? (
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : <Save className="w-4 h-4" />}
                        Save Changes
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Navigation Sidebar */}
                    <div className="lg:col-span-4 space-y-4">
                        <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-4 border border-gray-100 dark:border-gray-800 shadow-sm sticky top-24">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as TabType)}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${activeTab === tab.id
                                        ? 'bg-gray-50 dark:bg-gray-800'
                                        : 'hover:bg-gray-50/50 dark:hover:bg-gray-800/50'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${activeTab === tab.id ? `${tab.bg} ${tab.color}` : 'bg-gray-100 text-gray-400 dark:bg-gray-700'
                                            }`}>
                                            <tab.icon className="w-5 h-5" />
                                        </div>
                                        <span className={`font-bold text-sm ${activeTab === tab.id ? 'text-gray-900 dark:text-white' : 'text-gray-500'
                                            }`}>{tab.label}</span>
                                    </div>
                                    <ChevronRight className={`w-4 h-4 transition-transform ${activeTab === tab.id ? 'text-orange-500 rotate-90 md:rotate-0' : 'text-gray-300'
                                        }`} />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Active Tab Panel */}
                    <div className="lg:col-span-8">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                                className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 md:p-12 border border-gray-100 dark:border-gray-800 shadow-sm"
                            >
                                {activeTab === 'profile' && (
                                    <div className="space-y-8">
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase">Lab Profile</h2>
                                            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Public information about your facility</p>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Laboratory Name</label>
                                                <div className="relative">
                                                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        value={labData.name}
                                                        onChange={handleInputChange}
                                                        className="w-full pl-12 pr-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-orange-500/20"
                                                        placeholder="e.g. Health Align Diagnostic"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Contact Phone</label>
                                                <div className="relative">
                                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        name="phone"
                                                        value={labData.phone}
                                                        onChange={handleInputChange}
                                                        className="w-full pl-12 pr-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-orange-500/20"
                                                        placeholder="Official mobile or line number"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Address</label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        name="address"
                                                        value={labData.address}
                                                        onChange={handleInputChange}
                                                        className="w-full pl-12 pr-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-orange-500/20"
                                                        placeholder="Full postal address"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">City</label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        name="city"
                                                        value={labData.city || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full pl-12 pr-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-orange-500/20"
                                                        placeholder="City name"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description / Bio</label>
                                                <textarea
                                                    name="description"
                                                    value={labData.description}
                                                    onChange={handleInputChange}
                                                    rows={4}
                                                    className="w-full px-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-orange-500/20 resize-none"
                                                    placeholder="Tell patients about your services..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'pathologist' && (
                                    <div className="space-y-8">
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase">Pathologist Details</h2>
                                            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Medical professional signing the reports</p>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Pathologist Name</label>
                                                <div className="relative">
                                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        name="pathologist_name"
                                                        value={labData.pathologist_name}
                                                        onChange={handleInputChange}
                                                        className="w-full pl-12 pr-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-orange-500/20"
                                                        placeholder="e.g. Dr. Alok Sarma"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Registration Number</label>
                                                <div className="relative">
                                                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        name="pathologist_reg"
                                                        value={labData.pathologist_reg}
                                                        onChange={handleInputChange}
                                                        className="w-full pl-12 pr-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-orange-500/20"
                                                        placeholder="e.g. 44211"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Designation</label>
                                                <div className="relative">
                                                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        name="pathologist_desig"
                                                        value={labData.pathologist_desig}
                                                        onChange={handleInputChange}
                                                        className="w-full pl-12 pr-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-orange-500/20"
                                                        placeholder="e.g. MD, PATHOLOGIST"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'report' && (
                                    <div className="space-y-8">
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase">Report Format</h2>
                                            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Choose from 20 professional designs</p>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                            {Object.entries(REPORT_FORMAT_NAMES).map(([key, name]) => (
                                                <div
                                                    key={key}
                                                    onClick={() => setLabData(prev => ({ ...prev, report_format: key as ReportFormat }))}
                                                    className={`cursor-pointer group p-4 rounded-2xl border-2 transition-all ${labData.report_format === key
                                                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10 shadow-lg'
                                                        : 'border-gray-200 dark:border-gray-700 hover:border-orange-300 hover:shadow-md'
                                                        }`}
                                                >
                                                    {/* Format Preview with Real Design */}
                                                    <div className="w-full aspect-[3/4] rounded-xl overflow-hidden border mb-3 relative bg-white text-[4px]">
                                                        {/* Classic Medical */}
                                                        {key === 'classic_medical' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="text-center border-b-2 border-black pb-1 mb-1">
                                                                    <div className="font-bold text-[5px]">MEDICAL LAB</div>
                                                                    <div className="text-[3px] text-gray-600">123 Health Street</div>
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-0.5 text-[3px] mb-1 pb-1 border-b">
                                                                    <div><strong>Patient:</strong> John Doe</div>
                                                                    <div><strong>ID:</strong> #12345</div>
                                                                    <div><strong>Age:</strong> 35Y / M</div>
                                                                    <div><strong>Date:</strong> 14 Jan</div>
                                                                </div>
                                                                <table className="w-full border-2 border-black text-[3px]">
                                                                    <thead><tr className="bg-gray-200 border-b-2 border-black"><th className="p-0.5 text-left border-r border-black">Test</th><th className="p-0.5 text-center w-6">Result</th></tr></thead>
                                                                    <tbody>
                                                                        <tr className="border-b border-gray-400"><td className="p-0.5 border-r border-gray-400">Hemoglobin</td><td className="p-0.5 text-center font-bold">14.5</td></tr>
                                                                        <tr className="border-b border-gray-400"><td className="p-0.5 border-r border-gray-400">WBC Count</td><td className="p-0.5 text-center font-bold">7500</td></tr>
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        )}

                                                        {/* Modern Minimalist */}
                                                        {key === 'modern_minimalist' && (
                                                            <div className="h-full p-2">
                                                                <div className="text-center border-b border-gray-300 pb-2 mb-2">
                                                                    <div className="font-light text-[7px] tracking-wide">MEDICAL LAB</div>
                                                                </div>
                                                                <div className="text-[3px] space-y-1 mb-2">
                                                                    <div className="flex justify-between"><span className="text-gray-500">Patient</span><span className="font-semibold">John Doe</span></div>
                                                                    <div className="flex justify-between"><span className="text-gray-500">Age</span><span className="font-semibold">35Y / M</span></div>
                                                                    <div className="flex justify-between border-b border-gray-200 pb-1"><span className="text-gray-500">Report #12345</span><span className="font-semibold">14 Jan 2026</span></div>
                                                                </div>
                                                                <div className="space-y-1.5">
                                                                    <div className="border-b pb-0.5"><span className="font-semibold text-[4px]">Complete Blood Count</span></div>
                                                                    <div className="flex justify-between text-[3px]"><span className="text-gray-700">Hemoglobin</span><span className="font-bold">14.5 g/dL</span></div>
                                                                    <div className="flex justify-between text-[3px]"><span className="text-gray-700">WBC</span><span className="font-bold">7500 /µL</span></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Corporate Blue */}
                                                        {key === 'corporate_blue' && (
                                                            <div className="h-full">
                                                                <div className="bg-blue-600 p-1 flex justify-between items-center">
                                                                    <div className="text-white text-[5px] font-bold">MEDICAL LAB</div>
                                                                    <div className="text-white text-[5px] font-bold">#12345</div>
                                                                </div>
                                                                <div className="p-1 bg-gray-50 grid grid-cols-2 gap-0.5 text-[3px]">
                                                                    <div><span className="text-gray-500 text-[2px]">Patient</span><br /><strong>John Doe</strong></div>
                                                                    <div><span className="text-gray-500 text-[2px]">Age</span><br /><strong>35Y / M</strong></div>
                                                                </div>
                                                                <table className="w-full text-[3px]">
                                                                    <thead><tr className="bg-blue-600 text-white"><th className="p-0.5 text-left">Test</th><th className="p-0.5 text-center w-6">Result</th></tr></thead>
                                                                    <tbody>
                                                                        <tr className="bg-blue-50"><td colSpan={2} className="p-0.5 font-bold text-blue-900">CBC</td></tr>
                                                                        <tr className="border-b border-gray-200"><td className="p-0.5">Hemoglobin</td><td className="p-0.5 text-center font-bold text-blue-700">14.5</td></tr>
                                                                        <tr className="border-b border-gray-200"><td className="p-0.5">WBC</td><td className="p-0.5 text-center font-bold text-blue-700">7500</td></tr>
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        )}

                                                        {/* Elegant Purple */}
                                                        {key === 'elegant_purple' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="text-center mb-1.5 pb-1 border-b-2 border-purple-400">
                                                                    <div className="font-bold text-purple-900 text-[6px]">MEDICAL LAB</div>
                                                                    <div className="inline-block mt-0.5 px-1.5 py-0.5 bg-purple-100 rounded-full text-[3px] font-semibold text-purple-900">Lab Report</div>
                                                                </div>
                                                                <div className="bg-purple-50 rounded-lg p-1 mb-1.5 grid grid-cols-2 gap-0.5 text-[3px]">
                                                                    <div className="bg-white p-0.5 rounded"><span className="text-purple-600 font-semibold text-[2px]">Patient</span><br /><strong>John Doe</strong></div>
                                                                    <div className="bg-white p-0.5 rounded"><span className="text-purple-600 font-semibold text-[2px]">Age</span><br /><strong>35Y / M</strong></div>
                                                                </div>
                                                                <div className="border-2 border-purple-200 rounded-lg overflow-hidden">
                                                                    <div className="bg-gradient-to-r from-purple-600 to-purple-400 text-white px-1 py-0.5 text-[3px] font-bold">Complete Blood Count</div>
                                                                    <div className="p-1 space-y-0.5">
                                                                        <div className="flex justify-between bg-purple-50/50 rounded px-1 py-0.5 text-[3px]"><span className="font-semibold">Hemoglobin</span><span className="font-bold text-purple-700">14.5 g/dL</span></div>
                                                                        <div className="flex justify-between bg-purple-50/50 rounded px-1 py-0.5 text-[3px]"><span className="font-semibold">WBC</span><span className="font-bold text-purple-700">7500 /µL</span></div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Clinical Green */}
                                                        {key === 'clinical_green' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="text-center border-b-2 border-green-600 pb-1 mb-1">
                                                                    <div className="font-bold text-[5px] text-green-900">MEDICAL LAB</div>
                                                                </div>
                                                                <table className="w-full border-2 border-green-600 text-[3px]">
                                                                    <thead><tr className="bg-green-100 border-b-2 border-green-600"><th className="p-0.5 text-left">Test</th><th className="p-0.5 w-6">Result</th></tr></thead>
                                                                    <tbody><tr><td className="p-0.5">HGB</td><td className="p-0.5 font-bold text-green-700">14.5</td></tr></tbody>
                                                                </table>
                                                            </div>
                                                        )}

                                                        {/* Warm Orange */}
                                                        {key === 'warm_orange' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="text-center border-b-2 border-orange-500 pb-1 mb-1">
                                                                    <div className="font-bold text-[5px] text-orange-900">MEDICAL LAB</div>
                                                                </div>
                                                                <table className="w-full border-2 border-orange-500 text-[3px]">
                                                                    <thead><tr className="bg-orange-100 border-b-2 border-orange-500"><th className="p-0.5 text-left">Test</th><th className="p-0.5 w-6">Result</th></tr></thead>
                                                                    <tbody><tr><td className="p-0.5">HGB</td><td className="p-0.5 font-bold text-orange-700">14.5</td></tr></tbody>
                                                                </table>
                                                            </div>
                                                        )}

                                                        {/* Professional Navy - Blue variant */}
                                                        {key === 'professional_navy' && (
                                                            <div className="h-full">
                                                                <div className="bg-blue-900 p-1 text-center"><div className="text-white text-[5px] font-bold">MEDICAL LAB</div></div>
                                                                <table className="w-full text-[3px]">
                                                                    <thead><tr className="bg-blue-900 text-white"><th className="p-0.5">Test</th><th className="p-0.5 w-6">Result</th></tr></thead>
                                                                    <tbody><tr><td className="p-0.5">HGB</td><td className="p-0.5 font-bold text-blue-900">14.5</td></tr></tbody>
                                                                </table>
                                                            </div>
                                                        )}

                                                        {/* Fresh Teal */}
                                                        {key === 'fresh_teal' && (
                                                            <div className="h-full">
                                                                <div className="bg-teal-600 p-1 text-center"><div className="text-white text-[5px] font-bold">MEDICAL LAB</div></div>
                                                                <table className="w-full text-[3px]">
                                                                    <thead><tr className="bg-teal-600 text-white"><th className="p-0.5">Test</th><th className="p-0.5 w-6">Result</th></tr></thead>
                                                                    <tbody><tr className="bg-teal-50"><td className="p-0.5">HGB</td><td className="p-0.5 font-bold text-teal-700">14.5</td></tr></tbody>
                                                                </table>
                                                            </div>
                                                        )}

                                                        {/* Bold Red */}
                                                        {key === 'bold_red' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="text-center border-b-2 border-red-600 pb-1 mb-1">
                                                                    <div className="font-bold text-[5px] text-red-900">MEDICAL LAB</div>
                                                                </div>
                                                                <table className="w-full border-2 border-red-600 text-[3px]">
                                                                    <thead><tr className="bg-red-100 border-b-2 border-red-600"><th className="p-0.5">Test</th><th className="p-0.5 w-6">Result</th></tr></thead>
                                                                    <tbody><tr><td className="p-0.5">HGB</td><td className="p-0.5 font-bold text-red-700">14.5</td></tr></tbody>
                                                                </table>
                                                            </div>
                                                        )}

                                                        {/* Luxury Gold */}
                                                        {key === 'luxury_gold' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="text-center border-b-2 border-yellow-600 pb-1 mb-1">
                                                                    <div className="font-bold text-[6px] text-yellow-900">MEDICAL LAB</div>
                                                                </div>
                                                                <div className="border-2 border-yellow-500 rounded-lg overflow-hidden">
                                                                    <div className="bg-gradient-to-r from-yellow-500 to-yellow-400 px-1 py-0.5 text-[3px] font-bold text-yellow-900">CBC</div>
                                                                    <div className="p-1"><div className="flex justify-between text-[3px]"><span>HGB</span><span className="font-bold text-yellow-700">14.5</span></div></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Tech Gray */}
                                                        {key === 'tech_gray' && (
                                                            <div className="h-full p-2">
                                                                <div className="text-center border-b border-gray-400 pb-2 mb-2">
                                                                    <div className="font-light text-[7px] text-gray-700">MEDICAL LAB</div>
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <div className="flex justify-between text-[3px]"><span className="text-gray-600">Patient</span><span>John Doe</span></div>
                                                                    <div className="flex justify-between text-[3px]"><span className="text-gray-600">HGB</span><span className="font-bold text-gray-900">14.5</span></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Vibrant Indigo */}
                                                        {key === 'vibrant_indigo' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="text-center mb-1 pb-1 border-b-2 border-indigo-400">
                                                                    <div className="font-bold text-indigo-900 text-[6px]">MEDICAL LAB</div>
                                                                </div>
                                                                <div className="border-2 border-indigo-200 rounded-lg overflow-hidden">
                                                                    <div className="bg-gradient-to-r from-indigo-600 to-indigo-400 text-white px-1 py-0.5 text-[3px] font-bold">CBC</div>
                                                                    <div className="p-1"><div className="flex justify-between text-[3px]"><span>HGB</span><span className="font-bold text-indigo-700">14.5</span></div></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Natural Olive */}
                                                        {key === 'natural_olive' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="text-center border-b-2 border-lime-700 pb-1 mb-1">
                                                                    <div className="font-bold text-[5px] text-lime-900">MEDICAL LAB</div>
                                                                </div>
                                                                <table className="w-full border-2 border-lime-700 text-[3px]">
                                                                    <thead><tr className="bg-lime-100 border-b-2 border-lime-700"><th className="p-0.5">Test</th><th className="p-0.5 w-6">Result</th></tr></thead>
                                                                    <tbody><tr><td className="p-0.5">HGB</td><td className="p-0.5 font-bold text-lime-700">14.5</td></tr></tbody>
                                                                </table>
                                                            </div>
                                                        )}

                                                        {/* Compact Dense */}
                                                        {key === 'compact_dense' && (
                                                            <div className="h-full p-0.5">
                                                                <div className="text-center border-b border-black pb-0.5 mb-0.5"><div className="font-bold text-[4px]">LAB</div></div>
                                                                <div className="text-[2px] mb-0.5">Patient: John Doe | Age: 35</div>
                                                                <table className="w-full border border-black text-[2px]">
                                                                    <thead><tr className="bg-gray-200"><th className="p-0.5">Test</th><th className="p-0.5 w-4">Result</th></tr></thead>
                                                                    <tbody><tr><td className="p-0.5">HGB</td><td className="p-0.5">14.5</td></tr><tr><td className="p-0.5">WBC</td><td className="p-0.5">7500</td></tr></tbody>
                                                                </table>
                                                            </div>
                                                        )}

                                                        {/* Spacious Airy */}
                                                        {key === 'spacious_airy' && (
                                                            <div className="h-full p-3">
                                                                <div className="text-center border-b border-gray-300 pb-3 mb-3"><div className="font-light text-[8px]">MEDICAL LAB</div></div>
                                                                <div className="space-y-2 text-[3px]">
                                                                    <div className="flex justify-between"><span>Patient</span><span>John Doe</span></div>
                                                                    <div className="flex justify-between"><span>HGB</span><span className="font-bold">14.5</span></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Boxed Cards */}
                                                        {key === 'boxed_cards' && (
                                                            <div className="h-full p-1">
                                                                <div className="text-center mb-1"><div className="font-bold text-[5px]">MEDICAL LAB</div></div>
                                                                <div className="border-2 border-gray-300 rounded-lg p-1 mb-1">
                                                                    <div className="text-[2px] mb-0.5"><strong>Patient:</strong> John Doe</div>
                                                                    <div className="text-[2px]"><strong>Age:</strong> 35Y</div>
                                                                </div>
                                                                <div className="border-2 border-orange-300 rounded-lg p-1">
                                                                    <div className="font-bold text-[3px] mb-0.5">CBC</div>
                                                                    <div className="text-[2px]">HGB: <strong>14.5</strong></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Horizontal Layout */}
                                                        {key === 'horizontal_layout' && (
                                                            <div className="h-full p-1">
                                                                <div className="text-center border-b pb-0.5 mb-1"><div className="font-bold text-[4px]">MEDICAL LAB</div></div>
                                                                <div className="grid grid-cols-2 gap-1 text-[2px]">
                                                                    <div className="border rounded p-0.5"><strong>Patient</strong><br />John Doe</div>
                                                                    <div className="border rounded p-0.5"><strong>HGB</strong><br />14.5 g/dL</div>
                                                                    <div className="border rounded p-0.5"><strong>Age</strong><br />35Y / M</div>
                                                                    <div className="border rounded p-0.5"><strong>WBC</strong><br />7500 /µL</div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Gradient Headers */}
                                                        {key === 'gradient_headers' && (
                                                            <div className="h-full">
                                                                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-1 text-center"><div className="text-white text-[5px] font-bold">MEDICAL LAB</div></div>
                                                                <div className="p-1">
                                                                    <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded p-1 mb-1 text-[2px]"><strong>Patient:</strong> John Doe</div>
                                                                    <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded px-1 py-0.5 text-[3px] font-bold mb-0.5">CBC</div>
                                                                    <div className="text-[2px]">HGB: <strong>14.5</strong></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Borderless Clean */}
                                                        {key === 'borderless_clean' && (
                                                            <div className="h-full p-2">
                                                                <div className="text-center pb-2 mb-2"><div className="font-light text-[7px]">MEDICAL LAB</div></div>
                                                                <div className="space-y-1 text-[3px]">
                                                                    <div className="flex justify-between border-b border-gray-200 pb-0.5"><span>Patient</span><span>John Doe</span></div>
                                                                    <div className="font-semibold text-[4px] pt-1">CBC</div>
                                                                    <div className="flex justify-between"><span>Hemoglobin</span><span className="font-bold">14.5 g/dL</span></div>
                                                                    <div className="flex justify-between"><span>WBC</span><span className="font-bold">7500 /µL</span></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Classic Letterhead */}
                                                        {key === 'classic_letterhead' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="border-b-4 border-double border-black pb-1 mb-1">
                                                                    <div className="text-center font-bold text-[6px]">MEDICAL LABORATORY</div>
                                                                    <div className="text-center text-[2px]">123 Health Street | Ph: (123) 456-7890</div>
                                                                </div>
                                                                <div className="text-[3px] mb-1">
                                                                    <div className="mb-0.5"><strong>PATIENT:</strong> John Doe</div>
                                                                    <div><strong>AGE/SEX:</strong> 35Y / Male</div>
                                                                </div>
                                                                <div className="text-[3px]">
                                                                    <div className="font-bold mb-0.5">COMPLETE BLOOD COUNT</div>
                                                                    <div>Hemoglobin: <strong>14.5 g/dL</strong></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Professional B&W */}
                                                        {key === 'professional_bw' && (
                                                            <div className="h-full p-1.5">
                                                                <div className="text-center border-b-2 border-black pb-1 mb-1">
                                                                    <div className="font-bold text-[6px]">MEDICAL LAB</div>
                                                                </div>
                                                                <div className="text-[3px] mb-1 pb-1 border-b border-black">
                                                                    <div><strong>Patient:</strong> John Doe</div>
                                                                    <div><strong>Date:</strong> 14 Jan</div>
                                                                </div>
                                                                <div className="bg-black text-white p-0.5 text-[4px] font-bold text-center">RESULTS</div>
                                                                <div className="text-[3px] mt-1">
                                                                    <div className="flex justify-between border-b border-gray-100 pb-0.5"><span>HGB</span><strong>14.5</strong></div>
                                                                    <div className="flex justify-between"><span>WBC</span><strong>7500</strong></div>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Selected Checkmark */}
                                                        {labData.report_format === key && (
                                                            <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center shadow-lg">
                                                                <Check className="w-3 h-3 text-white" />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Format Name */}
                                                    <h3 className="font-bold text-xs text-center text-gray-900 dark:text-white">{name}</h3>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'finance' && (
                                    <div className="space-y-8">
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase">Finance & Tax</h2>
                                            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Configure GST/Tax settings for your invoices</p>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between p-6 bg-gray-50 dark:bg-gray-800 rounded-[2rem] border border-gray-100 dark:border-gray-700">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-2xl flex items-center justify-center">
                                                        <CreditCard className="w-6 h-6" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-black text-gray-900 dark:text-white">Enable Tax Charging</h3>
                                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Include tax breakdown in all invoices</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => setLabData(prev => ({ ...prev, tax_enabled: !prev.tax_enabled }))}
                                                    className={`w-14 h-8 rounded-full transition-all relative ${labData.tax_enabled ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}
                                                >
                                                    <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${labData.tax_enabled ? 'right-1' : 'left-1'}`} />
                                                </button>
                                            </div>

                                            {labData.tax_enabled && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                                                >
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Tax Name (e.g. GST, VAT)</label>
                                                        <div className="relative">
                                                            <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                            <input
                                                                type="text"
                                                                name="tax_name"
                                                                value={labData.tax_name}
                                                                onChange={handleInputChange}
                                                                className="w-full pl-12 pr-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-green-500/20"
                                                                placeholder="GST"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Tax Percentage (%)</label>
                                                        <div className="relative">
                                                            <Percent className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                            <input
                                                                type="number"
                                                                name="tax_percentage"
                                                                value={labData.tax_percentage}
                                                                onChange={handleInputChange}
                                                                className="w-full pl-12 pr-6 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-green-500/20"
                                                                placeholder="18"
                                                            />
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </>
    );
};

LabSettings.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default LabSettings;
