import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Phone, Calendar, ArrowLeft,
    FlaskConical, CheckCircle, Clock,
    FileText, Download, Printer, MoreVertical,
    Activity, Shield, MapPin, Loader2, Sparkles
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { formatCurrency } from '@/utils/formatters';
import { REPORT_FORMATS } from '@/utils/report_formats';

// Define Report Data Structure Locally or Import if Shared
interface ReportData {
    tests: any;
    observations: string;
    conclusion: string;
}

const PatientDetail: NextPageWithLayout = () => {
    const router = useRouter();
    const { id: phone } = router.query;
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [patientInfo, setPatientInfo] = useState<any>(null);
    const [historyGroups, setHistoryGroups] = useState<any[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5; // Grouped sessions per page
    const [allPatients, setAllPatients] = useState<any[]>([]);
    const [currentIndex, setCurrentIndex] = useState<number>(-1);

    // Print State
    const [printingReport, setPrintingReport] = useState<boolean>(false);
    const [printRequests, setPrintRequests] = useState<any[]>([]);
    const [printReportData, setPrintReportData] = useState<ReportData | null>(null);
    const [printLabDetails, setPrintLabDetails] = useState<any>(null);
    const [isPreparingPrint, setIsPreparingPrint] = useState<boolean>(false);

    // Invoice Print State
    const invoiceRef = useRef<HTMLDivElement>(null);
    const [isPrintingInvoice, setIsPrintingInvoice] = useState(false);
    const [selectedInvoiceGroup, setSelectedInvoiceGroup] = useState<any>(null);
    const [labUser, setLabUser] = useState<any>(null);
    const [taxSettings, setTaxSettings] = useState({ enabled: false, name: 'GST', percentage: 5 });



    useEffect(() => {
        const storedUser = localStorage.getItem('lab_user');
        if (!storedUser) {
            router.push('');
            return;
        }
        if (router.isReady && phone) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            setLabUser(parsedUser);
            const labId = parsedUser.lab_id || parsedUser.lab?.id || parsedUser.id;
            fetchPatientDetails(labId, phone);
            fetchLabSettings(labId);
        }
    }, [router.isReady, phone]);

    const fetchLabSettings = async (labId: any) => {
        try {
            const res = await apiService.read('lab_settings', `lab_id = ${labId}`);
            if (!res.err && res.data && res.data[0]) {
                const settings = res.data[0];
                if (settings.tax_settings) {
                    setTaxSettings(JSON.parse(settings.tax_settings));
                }
            }
        } catch (e) {
            console.error("Failed to fetch lab settings");
        }
    };

    const handlePrintInvoice = async (group: any) => {
        setSelectedInvoiceGroup(group);
        setIsPrintingInvoice(true);
        try {
            const html2pdf = (await import('html2pdf.js')).default;

            // Short delay to ensure the template renders with the new group data
            setTimeout(async () => {
                if (!invoiceRef.current) {
                    setIsPrintingInvoice(false);
                    return;
                }
                const element = invoiceRef.current;
                const opt = {
                    margin: [5, 5, 5, 5] as [number, number, number, number],
                    filename: `Invoice_${group.invoice_id || 'receipt'}.pdf`,
                    image: { type: 'jpeg' as const, quality: 0.98 },
                    html2canvas: { scale: 2, useCORS: true, logging: false },
                    jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
                };

                await html2pdf().from(element).set(opt).toPdf().get('pdf').then((pdf: any) => {
                    pdf.autoPrint();
                    window.open(pdf.output('bloburl'), '_blank');
                });
                setIsPrintingInvoice(false);
            }, 500);
        } catch (error) {
            console.error("Print failed:", error);
            toast.error("Failed to generate invoice");
            setIsPrintingInvoice(false);
        }
    };

    const fetchPatientDetails = async (labId: any, currentPhone: any) => {
        setLoading(true);
        try {
            // Fetch ALL requests for the lab to build the patient registry for navigation
            const labRes = await apiService.read('lab_requests', `lab_id = ${labId}`);
            if (!labRes.err) {
                const allData = labRes.data || [];
                const uniquePatientsMap: any = {};
                allData.forEach((req: any) => {
                    if (!uniquePatientsMap[req.patient_phone]) {
                        uniquePatientsMap[req.patient_phone] = {
                            name: req.patient_name,
                            phone: req.patient_phone
                        };
                    }
                });

                // Established sorted list (alphabetical by name)
                const sortedPatients = Object.values(uniquePatientsMap).sort((a: any, b: any) =>
                    a.name.localeCompare(b.name)
                );
                setAllPatients(sortedPatients);

                const index = sortedPatients.findIndex((p: any) => p.phone === currentPhone);
                setCurrentIndex(index);

                // Now filter just for the current patient
                const patientRequests = allData.filter((req: any) => req.patient_phone === currentPhone);

                if (patientRequests.length > 0) {
                    setPatientInfo({
                        name: patientRequests[0].patient_name,
                        phone: patientRequests[0].patient_phone,
                    });

                    // Grouping Logic
                    const groups: { [key: string]: any } = {};
                    patientRequests.forEach((req: any) => {
                        const dateKey = new Date(req.created_at).toISOString().split('T')[0];
                        const groupKey = req.invoice_id || `date-${dateKey}`;

                        if (!groups[groupKey]) {
                            groups[groupKey] = {
                                id: groupKey,
                                invoice_id: req.invoice_id || null,
                                date: req.created_at,
                                patient_name: req.patient_name,
                                patient_phone: req.patient_phone,
                                patient_age: req.patient_age,
                                patient_gender: req.patient_gender,
                                doctor_name: req.doctor_name,
                                items: []
                            };
                        }
                        groups[groupKey].items.push(req);
                    });

                    // Sort groups by date descending
                    const sortedGroups = Object.values(groups).sort((a: any, b: any) =>
                        new Date(b.date).getTime() - new Date(a.date).getTime()
                    );

                    setHistoryGroups(sortedGroups);
                } else {
                    toast.error("Patient not found");
                    router.push('/patients');
                }
            }
        } catch (e) {
            toast.error("Error fetching details");
        } finally {
            setLoading(false);
        }
    };

    const handleSamePagePrint = async (reqId: number, invoiceId: string | null, date: string, patientPhone: string) => {
        setIsPreparingPrint(true);
        try {
            // Replicate logic from reports/[id].tsx to fetch all grouped requests
            let query = '';
            if (invoiceId) {
                query = `invoice_id = '${invoiceId}'`;
            } else {
                const dateStr = new Date(date).toISOString().split('T')[0];
                query = `patient_phone = '${patientPhone}' AND created_at LIKE '${dateStr}%'`;
            }

            const allRes = await apiService.read('lab_requests', query);
            const allReqs = allRes.data || [];

            if (allReqs.length === 0) {
                toast.error("Could not load report data");
                setIsPreparingPrint(false);
                return;
            }

            // Build Report Data
            const rData: ReportData = {
                tests: {},
                observations: '',
                conclusion: ''
            };

            allReqs.forEach((r: any) => {
                if (r.report_payload) {
                    try {
                        const parsed = JSON.parse(r.report_payload);
                        rData.tests[r.id] = parsed.parameters || [];
                        if (parsed.observations) rData.observations = parsed.observations;
                        if (parsed.conclusion) rData.conclusion = parsed.conclusion;
                    } catch (e) { }
                }
            });

            // Let's assume user.lab_id is available and fetch lab.
            const labId = user?.lab_id || user?.id; // Fallback
            const labRes = await apiService.read('labs', `id = ${labId}`);
            const labDetails = labRes.data ? labRes.data[0] : null;

            setPrintRequests(allReqs);
            setPrintReportData(rData);
            setPrintLabDetails(labDetails);
            setPrintingReport(true);

            // Wait for render then print
            setTimeout(() => {
                window.print();
                setIsPreparingPrint(false);
                setPrintingReport(false);
            }, 1000); // 1 second delay to ensure render

        } catch (e) {
            console.error(e);
            toast.error("Failed to prepare print");
            setIsPreparingPrint(false);
        }
    };

    const navigateToPatient = (index: number) => {
        if (index >= 0 && index < allPatients.length) {
            const target = allPatients[index];
            setLoading(true);
            router.push(`/patients/${target.phone}`);
        }
    };

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
            <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-4" />
            <p className="font-bold text-gray-500">Retrieving Patient History...</p>
        </div>
    );



    return (
        <>
            <Head>
                <title>{patientInfo?.name} | Patient Details</title>
            </Head>


            <div className="pb-20 print:hidden">
                <button
                    onClick={() => router.push('/patients')}
                    className="flex items-center text-gray-400 hover:text-gray-900 mb-8 transition-colors group font-bold text-xs uppercase tracking-widest"
                >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                    Back to Registry
                </button>

                {/* Profile Header */}
                <div className="relative mb-12">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-orange-600 rounded-[3rem] opacity-10 blur-3xl -z-10" />
                    <div className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 border border-gray-100 dark:border-gray-800 shadow-xl flex flex-col md:flex-row items-center gap-10">
                        <div className="w-32 h-32 bg-orange-500 rounded-[2.5rem] shadow-2xl flex items-center justify-center text-5xl font-black text-white">
                            {patientInfo?.name?.charAt(0)}
                        </div>
                        <div className="flex-1 text-center md:text-left">
                            <h1 className="text-4xl font-black tracking-tight mb-2">{patientInfo?.name}</h1>
                            <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                <span className="flex items-center gap-2 text-sm font-bold text-gray-500 bg-gray-50 dark:bg-gray-800 px-4 py-2 rounded-full">
                                    <Phone className="w-4 h-4 text-orange-500" />
                                    {patientInfo?.phone}
                                </span>
                                <span className="flex items-center gap-2 text-sm font-bold text-gray-500 bg-gray-50 dark:bg-gray-800 px-4 py-2 rounded-full">
                                    <Clock className="w-4 h-4 text-blue-500" />
                                    Member since {new Date(historyGroups[historyGroups.length - 1]?.date).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-col gap-3 w-full md:w-auto">
                            <div className="flex gap-2">
                                <button
                                    onClick={() => navigateToPatient(currentIndex - 1)}
                                    disabled={currentIndex <= 0}
                                    className="flex-1 px-4 py-4 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-orange-500 rounded-2xl font-black uppercase tracking-widest text-[10px] disabled:opacity-30 transition-all border border-gray-100 dark:border-gray-800"
                                >
                                    Prev Patient
                                </button>
                                <button
                                    onClick={() => navigateToPatient(currentIndex + 1)}
                                    disabled={currentIndex === -1 || currentIndex >= allPatients.length - 1}
                                    className="flex-1 px-4 py-4 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-orange-500 rounded-2xl font-black uppercase tracking-widest text-[10px] disabled:opacity-30 transition-all border border-gray-100 dark:border-gray-800"
                                >
                                    Next Patient
                                </button>
                            </div>
                            <button
                                onClick={() => router.push('/requests/new')}
                                className="px-8 py-4 bg-orange-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-orange-500/20 hover:scale-105 transition-all w-full"
                            >
                                New Request
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Diagnostic Summary */}
                    <div className="lg:col-span-1 space-y-8">
                        <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 border border-gray-100 dark:border-gray-800 shadow-xl">
                            <h3 className="text-xl font-bold mb-6">Engagement Overview</h3>
                            <div className="space-y-6">
                                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Visits</p>
                                        <p className="text-2xl font-black">{historyGroups.length}</p>
                                    </div>
                                    <Activity className="w-8 h-8 text-orange-500 opacity-20" />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Completed Reports</p>
                                        <p className="text-2xl font-black">{historyGroups.reduce((acc, g) => acc + g.items.filter((h: any) => h.status === 'completed').length, 0)}</p>
                                    </div>
                                    <CheckCircle className="w-8 h-8 text-green-500 opacity-20" />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Revenue Contribution</p>
                                        <p className="text-2xl font-black text-blue-600">{formatCurrency(historyGroups.reduce((acc, g) => acc + g.items.reduce((sum: number, curr: any) => sum + (Number(curr.total_amount) || 0), 0), 0))}</p>
                                    </div>
                                    <Sparkles className="w-8 h-8 text-blue-500 opacity-20" />
                                </div>
                            </div>
                        </div>

                        {/* Extra Stats Card */}
                        <div className="bg-blue-600 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl" />
                            <Sparkles className="w-10 h-10 text-white/30 mb-4" />
                            <h4 className="text-2xl font-black mb-2">Total Parameters</h4>
                            <p className="text-4xl font-black">{historyGroups.reduce((acc, g) => acc + g.items.length, 0)}</p>
                            <p className="text-blue-200 text-xs font-bold mt-2 uppercase tracking-widest">Tests Analyzed</p>
                        </div>

                        <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/20 rounded-full -mr-16 -mt-16 blur-3xl" />
                            <Shield className="w-10 h-10 text-orange-500 mb-4" />
                            <h4 className="text-2xl font-black mb-2">Patient Security</h4>
                            <p className="text-gray-400 text-sm font-medium leading-relaxed">
                                Clinical data for {patientInfo?.name} is encrypted and stored according to medical data standards.
                            </p>
                        </div>
                    </div>

                    {/* Diagnostic History */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white dark:bg-gray-900 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-xl overflow-hidden">
                            <div className="p-8 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between">
                                <h3 className="text-2xl font-black">Clinical History</h3>
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                    <Clock className="w-3 h-3" />
                                    Grouped by Session
                                </div>
                            </div>

                            <div className="divide-y-8 divide-gray-50 dark:divide-gray-800">
                                {historyGroups.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((group, gIdx) => (
                                    <div key={gIdx} className="bg-white dark:bg-gray-900 overflow-hidden">
                                        {/* Group Header */}
                                        <div className="px-8 py-4 bg-slate-50/50 dark:bg-slate-800/20 border-b border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
                                                    <FileText className="w-4 h-4 text-orange-500" />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 leading-none mb-1">Prescription / Invoice</p>
                                                    <p className="text-sm font-black text-slate-800 dark:text-gray-200">
                                                        {group.invoice_id ? `#${group.invoice_id}` : 'General Entry'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-right">
                                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 leading-none mb-1">Session Date</p>
                                                    <p className="text-xs font-bold text-slate-600 dark:text-gray-400">
                                                        {new Date(group.date).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handlePrintInvoice(group)}
                                                    disabled={isPrintingInvoice}
                                                    className="p-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-orange-500 hover:scale-105 transition-all shadow-sm disabled:opacity-50 flex items-center gap-2"
                                                    title="Print Bill / Invoice"
                                                >
                                                    {isPrintingInvoice && selectedInvoiceGroup?.id === group.id ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Printer className="w-4 h-4" />
                                                    )}
                                                    <span className="text-[9px] font-black uppercase tracking-widest hidden sm:inline">Print Bill</span>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Group Items */}
                                        <div className="divide-y divide-gray-50 dark:divide-gray-800 overflow-x-auto">
                                            <div className="min-w-[600px] md:min-w-0">
                                                {group.items.map((req: any, idx: number) => (
                                                    <div key={idx} className="p-8 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                                        <div className="flex items-center gap-6">
                                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${req.status === 'completed'
                                                                ? 'bg-green-50 dark:bg-green-900/20 text-green-500'
                                                                : 'bg-orange-50 dark:bg-orange-900/20 text-orange-500'
                                                                }`}>
                                                                {req.status === 'completed' ? <CheckCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                                                            </div>
                                                            <div>
                                                                <p className="text-lg font-black text-gray-900 dark:text-white leading-tight">{req.test_name}</p>
                                                                <div className="flex items-center gap-4 mt-1">
                                                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                                                                        ID: #{req.id}
                                                                    </span>
                                                                    <span className={`text-[10px] font-black uppercase tracking-widest ${req.status === 'completed' ? 'text-green-500' : 'text-orange-500'
                                                                        }`}>
                                                                        {req.status}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3 w-full md:w-auto">
                                                            {req.status === 'completed' && (
                                                                <>
                                                                    <button
                                                                        onClick={() => router.push(`/reports/${req.id}`)}
                                                                        className="flex-1 md:flex-none px-6 py-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-sm hover:scale-105 transition-all text-center"
                                                                    >
                                                                        View Report
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleSamePagePrint(req.id, req.invoice_id, req.created_at, req.patient_phone)}
                                                                        disabled={isPreparingPrint}
                                                                        className="p-3 bg-slate-900 text-orange-500 rounded-xl hover:scale-105 transition-all shadow-xl shadow-orange-500/10 disabled:opacity-50"
                                                                        title="Print Report"
                                                                    >
                                                                        {isPreparingPrint ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
                                                                    </button>
                                                                </>
                                                            )}
                                                            {(req.status === 'pending' || req.status === 'sample_collected' || req.status === 'processing') && (
                                                                <button
                                                                    onClick={() => router.push(`/requests/generate/${req.id}`)}
                                                                    className="flex-1 md:flex-none px-6 py-3 bg-orange-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-orange-500/20 hover:scale-105 transition-all text-center"
                                                                >
                                                                    Generate
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination Controls */}
                            {historyGroups.length > itemsPerPage && (
                                <div className="p-8 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                                    <p className="text-xs font-bold text-gray-400">
                                        Showing {Math.min(historyGroups.length, (currentPage - 1) * itemsPerPage + 1)}-{Math.min(historyGroups.length, currentPage * itemsPerPage)} of {historyGroups.length} Sessions
                                    </p>
                                    <div className="flex gap-2">
                                        <button
                                            disabled={currentPage === 1}
                                            onClick={() => setCurrentPage(prev => prev - 1)}
                                            className="px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-500 disabled:opacity-30 transition-all hover:bg-gray-100"
                                        >
                                            Previous
                                        </button>
                                        <button
                                            disabled={currentPage * itemsPerPage >= historyGroups.length}
                                            onClick={() => setCurrentPage(prev => prev + 1)}
                                            className="px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-500 disabled:opacity-30 transition-all hover:bg-gray-100"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>


            {/* HIDDEN INVOICE TEMPLATE FOR PDF GENERATION */}
            <div style={{ position: 'absolute', left: '-9999px', top: '-9999px', pointerEvents: 'none' }}>
                <div
                    ref={invoiceRef}
                    className="invoice-container"
                    style={{
                        width: '200mm',
                        minHeight: '145mm',
                        backgroundColor: 'white',
                        color: '#000',
                        fontFamily: "'Inter', 'Arial', sans-serif",
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '5mm',
                        boxSizing: 'border-box'
                    }}
                >
                    <style>{`
                        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
                        .invoice-container { font-family: 'Inter', sans-serif; }
                        .tally-border { border: 1px solid #000; }
                        .tally-border-b { border-bottom: 1px solid #000; }
                        .tally-border-r { border-right: 1px solid #000; }
                        .tally-cell { padding: 2px 8px; font-size: 8px; }
                        .tally-label { font-size: 7px; font-weight: 700; color: #444; margin: 0; }
                        .tally-value { font-size: 9px; font-weight: 900; margin: 0; }
                    `}</style>

                    {selectedInvoiceGroup && (
                        <div className="tally-border" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                            {/* Header Section */}
                            <div className="tally-border-b" style={{ display: 'flex' }}>
                                <div className="tally-border-r" style={{ flex: 1.5, padding: '6px 12px' }}>
                                    <div style={{ marginBottom: '4px' }}>
                                        <h1 style={{ fontSize: '16px', fontWeight: '900', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            {labUser?.lab?.name || labUser?.name || 'DIAGNOSTIC CENTER'}
                                        </h1>
                                    </div>
                                    <p style={{ fontSize: '8px', fontWeight: '800', margin: '1px 0', color: '#000', maxWidth: '300px', textTransform: 'uppercase' }}>
                                        {labUser?.lab?.address || labUser?.location || 'ADDRESS NOT REGISTERED'}
                                    </p>
                                    <p style={{ fontSize: '9px', fontWeight: '900', margin: 0 }}>
                                        P: {labUser?.lab?.phone || labUser?.phone || 'CONTACT NOT REGISTERED'}
                                    </p>
                                </div>
                                <div style={{ flex: 1, padding: '6px 12px' }}>
                                    <div style={{ marginBottom: '4px' }}>
                                        <p className="tally-label">Invoice / Receipt No:</p>
                                        <p className="tally-value" style={{ fontSize: '12px' }}>#{selectedInvoiceGroup.invoice_id || '---'}</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '20px' }}>
                                        <div>
                                            <p className="tally-label">Date:</p>
                                            <p className="tally-value">{new Date(selectedInvoiceGroup.date).toLocaleDateString('en-GB')}</p>
                                        </div>
                                        <div>
                                            <p className="tally-label">Time:</p>
                                            <p className="tally-value">{new Date(selectedInvoiceGroup.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Patient Info */}
                            <div className="tally-border-b" style={{ display: 'flex', marginBottom: '10px' }}>
                                <div className="tally-border-r tally-cell" style={{ flex: 1.2 }}>
                                    <p className="tally-label">Patient Name:</p>
                                    <p className="tally-value" style={{ textTransform: 'uppercase' }}>{selectedInvoiceGroup.patient_name || '---'}</p>
                                </div>
                                <div className="tally-border-r tally-cell" style={{ flex: 0.8 }}>
                                    <p className="tally-label">Phone:</p>
                                    <p className="tally-value">
                                        {selectedInvoiceGroup.patient_phone
                                            ? `XXXXXX${selectedInvoiceGroup.patient_phone.slice(-4)}`
                                            : '---'}
                                    </p>
                                </div>
                                <div className="tally-border-r tally-cell" style={{ flex: 0.5 }}>
                                    <p className="tally-label">Age/Sex:</p>
                                    <p className="tally-value">{selectedInvoiceGroup.patient_age}Y / {selectedInvoiceGroup.patient_gender}</p>
                                </div>
                                <div className="tally-cell" style={{ flex: 1 }}>
                                    <p className="tally-label">Ref By Doctor:</p>
                                    <p className="tally-value" style={{ textTransform: 'uppercase' }}>{selectedInvoiceGroup.doctor_name || 'SELF'}</p>
                                </div>
                            </div>

                            {/* Table Header */}
                            <div className="tally-border-b" style={{ display: 'flex', backgroundColor: '#f2f2f2' }}>
                                <div className="tally-border-r" style={{ width: '40px', padding: '4px 8px', fontSize: '8px', fontWeight: '900' }}>Sl.</div>
                                <div className="tally-border-r" style={{ flex: 1, padding: '4px 8px', fontSize: '8px', fontWeight: '900' }}>PARTICULARS / TEST NAME</div>
                                <div className="tally-border-r" style={{ width: '60px', padding: '4px 8px', fontSize: '8px', fontWeight: '900', textAlign: 'center' }}>QTY</div>
                                <div style={{ width: '80px', padding: '4px 8px', fontSize: '8px', fontWeight: '900', textAlign: 'right' }}>AMOUNT</div>
                            </div>

                            {/* Table Rows */}
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                {selectedInvoiceGroup.items.map((item: any, idx: number) => (
                                    <div key={idx} style={{ display: 'flex' }}>
                                        <div className="tally-border-r" style={{ width: '40px', padding: '2px 8px', fontSize: '9px', fontWeight: '700' }}>{idx + 1}</div>
                                        <div className="tally-border-r" style={{ flex: 1, padding: '2px 8px' }}>
                                            <p style={{ fontSize: '9px', fontWeight: '800', margin: 0, textTransform: 'uppercase' }}>{item.test_name}</p>
                                        </div>
                                        <div className="tally-border-r" style={{ width: '60px', padding: '2px 8px', fontSize: '9px', fontWeight: '700', textAlign: 'center' }}>1</div>
                                        <div style={{ width: '80px', padding: '2px 8px', fontSize: '9px', fontWeight: '900', textAlign: 'right' }}>{formatCurrency(Number(item.total_amount) || 0)}</div>
                                    </div>
                                ))}
                                <div style={{ flex: 1, display: 'flex' }}>
                                    <div className="tally-border-r" style={{ width: '40px' }} />
                                    <div className="tally-border-r" style={{ flex: 1 }} />
                                    <div className="tally-border-r" style={{ width: '60px' }} />
                                    <div style={{ width: '80px' }} />
                                </div>
                            </div>

                            {/* Totals */}
                            <div className="tally-border-t" style={{ display: 'flex', borderTop: '1px solid #000' }}>
                                <div className="tally-border-r" style={{ flex: 1, padding: '10px 15px' }}>
                                    <p style={{ fontSize: '8px', fontWeight: '700', marginBottom: '2px' }}>Amount in words:</p>
                                    <p style={{ fontSize: '8px', fontWeight: '900', fontStyle: 'italic', color: '#444' }}>
                                        Indian Rupees {selectedInvoiceGroup.items.reduce((acc: number, curr: any) => acc + (Number(curr.total_amount) || 0), 0).toLocaleString('en-IN')} Only
                                    </p>
                                </div>
                                <div style={{ width: '140px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', backgroundColor: '#f2f2f2' }}>
                                        <span style={{ fontSize: '10px', fontWeight: '900' }}>TOTAL</span>
                                        <span style={{ fontSize: '11px', fontWeight: '900' }}>
                                            {formatCurrency(selectedInvoiceGroup.items.reduce((acc: number, curr: any) => acc + (Number(curr.total_amount) || 0), 0))}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="tally-border-t" style={{ borderTop: '1px solid #000', padding: '10px', display: 'flex', justifyContent: 'space-between' }}>
                                <div style={{ maxWidth: '300px' }}>
                                    <p style={{ fontSize: '7px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px', textDecoration: 'underline' }}>Terms & Conditions:</p>
                                    <p style={{ fontSize: '7px', fontWeight: '600', color: '#444', margin: 0, lineHeight: '1.4' }}>
                                        1. This is a computer generated invoice.<br />
                                        2. Report collection timing depends on test type.<br />
                                        3. Please bring this receipt for report collection.
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '8px', fontWeight: '700', margin: '0 0 20px 0' }}>for {labUser?.name || 'Authorized Signatory'}</p>
                                    <p style={{ fontSize: '8px', fontWeight: '900', textTransform: 'uppercase' }}>Authorized Signatory</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Hidden Report Preview for Printing */}
            {printingReport && (
                <div id="unified-report-container" className="fixed inset-0 bg-white z-[9999] overflow-auto flex flex-col">
                    <div id="report-a4-preview" className="w-[210mm] mx-auto p-[15mm] bg-white text-black min-h-[297mm] flex flex-col">
                        {(() => {
                            const selectedFormat = printLabDetails?.report_format || 'classic_medical';
                            const FormatComponent = (REPORT_FORMATS as any)[selectedFormat];
                            return FormatComponent ? (
                                <div className="flex-1 flex flex-col">
                                    <FormatComponent
                                        labDetails={printLabDetails}
                                        labUser={labUser}
                                        primaryReq={printRequests[0]}
                                        requests={printRequests}
                                        reportData={printReportData}
                                    />
                                </div>
                            ) : null;
                        })()}
                    </div>
                </div>
            )}

            <style jsx global>{`
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 0;
                    }

                    body {
                        background: white !important;
                        visibility: hidden !important;
                    }

                    #unified-report-container {
                        visibility: visible !important;
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-shadow: none !important;
                        background: white !important;
                        z-index: 99999 !important;
                    }
                    
                    #unified-report-container * {
                        visibility: visible !important;
                    }

                    #report-a4-preview {
                        margin: 0 auto !important;
                        width: 210mm !important;
                        min-height: 297mm !important;
                    }

                    /* Hide everything else */
                    nav, .app-header, .print-hidden, aside, button, .invoice-container {
                        display: none !important;
                    }

                    /* Specifically allow the report header */
                    header {
                        display: block !important;
                    }
                }
            `}</style>
        </>
    );
};

PatientDetail.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default PatientDetail;
