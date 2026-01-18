import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText, ArrowLeft, Save, Plus, Trash2,
    CheckCircle, Loader2, Sparkles, User, FlaskConical,
    Activity, Clipboard, ChevronLeft, ChevronRight
} from 'lucide-react';
import { apiService } from '../../../../lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { REPORT_FORMATS, ReportFormat } from '../../../../utils/report_formats';

const GenerateReport: NextPageWithLayout = () => {
    const router = useRouter();
    const { id } = router.query;
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Global Report Data
    const [reportData, setReportData] = useState({
        observations: '',
        conclusion: '',
        // Keyed by request.id to hold parameters for each test
        tests: {} as { [key: string]: any[] }
    });

    const [masterTests, setMasterTests] = useState<any[]>([]);
    const [suggestions, setSuggestions] = useState<{ [key: string]: any[] }>({});
    const [showSuggestions, setShowSuggestions] = useState<{ [key: string]: boolean }>({});
    const [labUser, setLabUser] = useState<any>(null);
    const [labDetails, setLabDetails] = useState<any>(null);

    const unitPresets = [
        'g/dL', 'mg/dL', 'mmol/L', 'µmol/L', 'U/L', 'IU/L', '%', 'cells/µL',
        '10^6/µL', '10^3/µL', 'pg', 'fL', 'counts/field', 'ratio', 'negative/positive'
    ];

    const [selectedFormat, setSelectedFormat] = useState<ReportFormat>('classic_medical');
    const [previewScale, setPreviewScale] = useState(1);
    const [activeUnitDropdown, setActiveUnitDropdown] = useState<string | null>(null);
    const [selectedIndex, setSelectedIndex] = useState(-1);

    useEffect(() => {
        if (router.isReady && id) {
            initializeBuilder();
            fetchMasterTests();
        }
    }, [router.isReady, id]);

    const fetchMasterTests = async () => {
        try {
            const res = await apiService.read('master_tests', '1=1');
            if (!res.err) setMasterTests(res.data || []);
        } catch (e) {
            console.error("Failed to fetch master tests");
        }
    };

    const initializeBuilder = async () => {
        if (!id) return;
        setLoading(true);
        try {
            // 1. Fetch the trigger request to identify the invoice/patient
            const triggerRes = await apiService.read('lab_requests', `id = ${id}`);
            if (triggerRes.data && triggerRes.data.length > 0) {
                const triggerReq = triggerRes.data[0];

                // 2. Fetch ALL requests for this invoice (or patient+date if no invoice_id)
                let query = '';
                if (triggerReq.invoice_id) {
                    query = `invoice_id = '${triggerReq.invoice_id}'`;
                } else {
                    // Fallback grouping
                    const dateStr = new Date(triggerReq.created_at).toISOString().split('T')[0];
                    query = `patient_phone = '${triggerReq.patient_phone}' AND created_at LIKE '${dateStr}%'`;
                }

                // Append status filter to only include actionable items
                query += ` AND (status = 'processing' OR status = 'sample_collected' OR status = 'completed')`;

                const allRes = await apiService.read('lab_requests', query);
                const allRequests = allRes.data || [triggerReq];
                setRequests(allRequests);

                // 3. Initialize Report Data for each request
                const initialTests: any = {};
                let globalObs = '';
                let globalConc = '';
                let initialTheme = null;

                for (const req of allRequests) {
                    if (req.report_payload) {
                        try {
                            const parsed = JSON.parse(req.report_payload);
                            initialTests[req.id] = parsed.parameters || [];
                            // Use the last non-empty observation found
                            if (parsed.observations) globalObs = parsed.observations;
                            if (parsed.conclusion) globalConc = parsed.conclusion;
                            if (parsed.theme) initialTheme = parsed.theme;
                        } catch (e) { console.error("Parse error", e); }
                    } else if (req.test_id) {
                        // Auto-fill from LabTest definition
                        const testRes = await apiService.read('lab_tests', `id = ${req.test_id}`);
                        if (testRes.data && testRes.data.length > 0) {
                            const testDef = testRes.data[0];
                            initialTests[req.id] = [{
                                name: testDef.name,
                                result: '',
                                unit: testDef.unit || '',
                                range: testDef.normal_value || ''
                            }];
                        } else {
                            initialTests[req.id] = [{ name: req.test_name, result: '', unit: '', range: '' }];
                        }
                    } else {
                        initialTests[req.id] = [{ name: req.test_name, result: '', unit: '', range: '' }];
                    }
                }

                setReportData({
                    observations: globalObs,
                    conclusion: globalConc,
                    tests: initialTests
                });

                if (initialTheme) setSelectedFormat(initialTheme);

                // 4. Fetch Lab Details
                const stored = localStorage.getItem('lab_user');
                if (stored) {
                    const parsed = JSON.parse(stored);
                    setLabUser(parsed);
                    const labId = parsed.lab_id || parsed.lab?.id;
                    if (labId) {
                        const labRes = await apiService.read('labs', `id = ${labId}`);
                        if (!labRes.err && labRes.data && labRes.data.length > 0) {
                            const lab = labRes.data[0];
                            setLabDetails(lab);
                            if (lab.report_format && !initialTheme) {
                                setSelectedFormat(lab.report_format as ReportFormat);
                            }
                        }
                    }
                }

            } else {
                toast.error("Request not found");
                router.push('/requests');
            }
        } catch (e) {
            console.error(e);
            toast.error("Initialization Failed");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const updateScale = () => {
            const container = document.getElementById('report-a4-scale-parent');
            const content = document.getElementById('report-a4-preview-container');
            if (container && content) {
                const ratio = container.offsetWidth / 794;
                setPreviewScale(Math.min(ratio, 1));
            }
        };
        const timer = setTimeout(updateScale, 100);
        window.addEventListener('resize', updateScale);
        return () => {
            window.removeEventListener('resize', updateScale);
            clearTimeout(timer);
        };
    }, [requests, loading, selectedFormat]);

    // --- Parameter Management ---

    const handleAddParam = (reqId: string) => {
        const currentParams = reportData.tests[reqId] || [];
        setReportData({
            ...reportData,
            tests: {
                ...reportData.tests,
                [reqId]: [...currentParams, { name: '', result: '', unit: '', range: '' }]
            }
        });
    };

    const handleRemoveParam = (reqId: string, index: number) => {
        const currentParams = reportData.tests[reqId] || [];
        const newParams = currentParams.filter((_, i) => i !== index);
        setReportData({
            ...reportData,
            tests: {
                ...reportData.tests,
                [reqId]: newParams
            }
        });
    };

    const handleParamChange = (reqId: string, index: number, field: string, value: string) => {
        const currentParams = [...(reportData.tests[reqId] || [])];
        if (!currentParams[index]) return;

        (currentParams[index] as any)[field] = value;

        const uniqueKey = `${reqId}-${index}`;

        // Suggestion Logic
        if (field === 'name') {
            setSelectedIndex(-1);
            if (value.trim().length > 1) {
                const filtered = masterTests.filter(t =>
                    t.name.toLowerCase().includes(value.toLowerCase())
                ).slice(0, 5);
                setSuggestions({ ...suggestions, [uniqueKey]: filtered });
                setShowSuggestions({ ...showSuggestions, [uniqueKey]: true });
            } else {
                setShowSuggestions({ ...showSuggestions, [uniqueKey]: false });
            }
        }

        setReportData({
            ...reportData,
            tests: {
                ...reportData.tests,
                [reqId]: currentParams
            }
        });
    };

    const selectSuggestion = (reqId: string, index: number, test: any) => {
        const currentParams = [...(reportData.tests[reqId] || [])];
        currentParams[index] = {
            ...currentParams[index],
            name: test.name,
            unit: test.unit || '',
            range: test.normal_value || ''
        };

        const uniqueKey = `${reqId}-${index}`;
        setReportData({
            ...reportData,
            tests: { ...reportData.tests, [reqId]: currentParams }
        });
        setShowSuggestions({ ...showSuggestions, [uniqueKey]: false });
        setSelectedIndex(-1);
    };

    // --- Actions ---

    const handlePrint = async () => {
        const html2pdfLib = (await import('html2pdf.js')).default;
        const element = document.getElementById('report-a4-preview-container');
        if (!element) return;

        const opt = {
            margin: 0,
            filename: `Draft_Report_${primaryReq?.patient_name || 'Report'}.pdf`,
            image: { type: 'jpeg' as const, quality: 1.0 },
            html2canvas: {
                scale: 4,
                useCORS: true,
                letterRendering: true,
                onclone: (doc: Document) => {
                    const content = doc.getElementById('report-a4-preview-container');
                    if (content) content.style.transform = 'none';
                }
            },
            jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
        };

        toast.info("Preparing high-fidelity preview...");
        html2pdfLib().set(opt).from(element).save();
    };

    const handleFinalize = async () => {
        // Basic validation
        let isValid = true;
        Object.values(reportData.tests).forEach((params: any) => {
            if (params.some((p: any) => !p.name || !p.result)) isValid = false;
        });

        if (!isValid) {
            toast.warning("Please fill all parameter names and results for all tests");
            return;
        }

        setSubmitting(true);
        try {
            // Update ALL requests
            const updates = requests.map(req => {
                const payload = {
                    status: 'completed',
                    report_payload: JSON.stringify({
                        parameters: reportData.tests[req.id] || [],
                        observations: reportData.observations,
                        conclusion: reportData.conclusion,
                        theme: selectedFormat
                    }),
                    completed_at: new Date().toISOString(),
                    report_url: `/reports/${requests[0].id}` // Point to the primary request's ID as the report key
                };
                return apiService.update('lab_requests', `id=${req.id}`, payload);
            });

            await Promise.all(updates);
            toast.success("Unified Report Generated Successfully");
            window.open(`/reports/${requests[0].id}?print=true`, '_blank');
            router.push('/requests');
        } catch (e) {
            toast.error("Error finalizing report");
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <>
            <div className="min-h-[60vh] flex flex-col items-center justify-center">
                <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-4" />
                <p className="font-bold text-gray-500 animate-pulse">Initializing Unified Report Builder...</p>
            </div>
        </>
    );

    const primaryReq = requests[0];

    return (
        <>
            <Head>
                <title>Report Builder | {primaryReq?.patient_name}</title>
            </Head>

            <div className="pb-32">
                <button
                    onClick={() => router.back()}
                    className="flex items-center text-gray-400 hover:text-gray-900 mb-8 transition-colors group font-bold text-xs uppercase tracking-widest"
                >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                    Discard Changes
                </button>

                <div className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-purple-600 rounded-3xl shadow-xl shadow-purple-500/20 flex items-center justify-center">
                            <Sparkles className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black tracking-tight">Unified Report Builder</h1>
                            <p className="text-gray-500 font-bold mt-1">
                                {requests.length} Test{requests.length > 1 ? 's' : ''} in this Session
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col xl:flex-row items-start gap-12">
                    {/* Left Column: Builder Area */}
                    <div className="w-full xl:w-[60%] space-y-10">

                        {/* Unified Table for Data Entry */}
                        <section className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 shadow-xl border border-gray-100 dark:border-gray-800">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-2xl font-black tracking-tight">Enter Test Results</h3>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
                                        {requests.length} Test{requests.length > 1 ? 's' : ''} • {Object.values(reportData.tests).flat().length} Parameters
                                    </p>
                                </div>
                            </div>

                            <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-2xl">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-gray-50 dark:bg-gray-800 border-b-2 border-gray-300 dark:border-gray-700">
                                            <th className="py-3 px-4 text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 w-8">#</th>
                                            <th className="py-3 px-4 text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 border-l border-gray-200 dark:border-gray-700">Test Name</th>
                                            <th className="py-3 px-4 text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 border-l border-gray-200 dark:border-gray-700">Parameter</th>
                                            <th className="py-3 px-4 text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 text-center border-l border-gray-200 dark:border-gray-700 w-32">Result</th>
                                            <th className="py-3 px-4 text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 border-l border-gray-200 dark:border-gray-700 w-28">Unit</th>
                                            <th className="py-3 px-4 text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 border-l border-gray-200 dark:border-gray-700 w-40">Ref. Range</th>
                                            <th className="py-3 px-4 text-[10px] font-black uppercase tracking-wider text-gray-600 dark:text-gray-400 text-center border-l border-gray-200 dark:border-gray-700 w-16">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {requests.map((req, reqIndex) => {
                                            const params = reportData.tests[req.id] || [];
                                            return (
                                                <>
                                                    {params.map((param: any, idx: number) => {
                                                        const uniqueKey = `${req.id}-${idx}`;
                                                        const isFirstRow = idx === 0;
                                                        return (
                                                            <tr key={uniqueKey} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                                                                {/* Row Number */}
                                                                <td className="py-2 px-4 text-xs font-bold text-gray-400">
                                                                    {reqIndex + 1}.{idx + 1}
                                                                </td>

                                                                {/* Test Name (only show on first parameter) */}
                                                                <td className="py-2 px-4 border-l border-gray-100 dark:border-gray-800">
                                                                    {isFirstRow && (
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="px-2 py-1 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-lg text-[9px] font-black uppercase">
                                                                                {req.test_name}
                                                                            </span>
                                                                            <button
                                                                                onClick={() => handleAddParam(req.id)}
                                                                                className="opacity-0 group-hover:opacity-100 px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-[9px] font-black uppercase flex items-center gap-1 transition-opacity"
                                                                            >
                                                                                <Plus className="w-3 h-3" />
                                                                                Add Row
                                                                            </button>
                                                                        </div>
                                                                    )}
                                                                </td>

                                                                {/* Parameter Name */}
                                                                <td className="py-2 px-4 border-l border-gray-100 dark:border-gray-800 relative">
                                                                    <input
                                                                        value={param.name}
                                                                        onChange={e => handleParamChange(req.id, idx, 'name', e.target.value)}
                                                                        onFocus={() => {
                                                                            setSelectedIndex(-1);
                                                                            if (param.name.trim().length > 1) setShowSuggestions({ ...showSuggestions, [uniqueKey]: true });
                                                                        }}
                                                                        className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 focus:border-blue-500 py-1 px-2 font-bold text-sm outline-none"
                                                                        placeholder="Enter parameter"
                                                                    />
                                                                    <AnimatePresence>
                                                                        {showSuggestions[uniqueKey] && suggestions[uniqueKey]?.length > 0 && (
                                                                            <motion.div
                                                                                initial={{ opacity: 0, y: 10 }}
                                                                                animate={{ opacity: 1, y: 0 }}
                                                                                className="absolute left-0 top-full mt-1 w-full bg-white dark:bg-gray-900 border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden max-h-48 overflow-y-auto"
                                                                            >
                                                                                {suggestions[uniqueKey].map((s, si) => (
                                                                                    <button
                                                                                        key={si}
                                                                                        onClick={() => selectSuggestion(req.id, idx, s)}
                                                                                        className="w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs font-bold"
                                                                                    >
                                                                                        {s.name} <span className="text-gray-400 font-normal">({s.unit})</span>
                                                                                    </button>
                                                                                ))}
                                                                            </motion.div>
                                                                        )}
                                                                    </AnimatePresence>
                                                                </td>

                                                                {/* Result */}
                                                                <td className="py-2 px-4 border-l border-gray-100 dark:border-gray-800">
                                                                    <input
                                                                        value={param.result}
                                                                        onChange={e => handleParamChange(req.id, idx, 'result', e.target.value)}
                                                                        className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 focus:border-blue-500 py-1 px-2 font-black text-blue-600 dark:text-blue-400 text-center outline-none"
                                                                        placeholder="Result"
                                                                    />
                                                                </td>

                                                                {/* Unit */}
                                                                <td className="py-2 px-4 border-l border-gray-100 dark:border-gray-800">
                                                                    <input
                                                                        value={param.unit}
                                                                        onChange={e => handleParamChange(req.id, idx, 'unit', e.target.value)}
                                                                        className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 focus:border-blue-500 py-1 px-2 font-bold text-xs text-gray-500 dark:text-gray-400 outline-none"
                                                                        placeholder="Unit"
                                                                    />
                                                                </td>

                                                                {/* Range */}
                                                                <td className="py-2 px-4 border-l border-gray-100 dark:border-gray-800">
                                                                    <input
                                                                        value={param.range}
                                                                        onChange={e => handleParamChange(req.id, idx, 'range', e.target.value)}
                                                                        className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 focus:border-blue-500 py-1 px-2 font-medium text-[10px] text-gray-400 outline-none"
                                                                        placeholder="Range"
                                                                    />
                                                                </td>

                                                                {/* Delete Button */}
                                                                <td className="py-2 px-4 text-center border-l border-gray-100 dark:border-gray-800">
                                                                    <button
                                                                        onClick={() => handleRemoveParam(req.id, idx)}
                                                                        className="w-7 h-7 flex items-center justify-center bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity mx-auto"
                                                                    >
                                                                        <Trash2 className="w-3 h-3" />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </section>


                        {/* Global Interpretation Section */}
                        <section className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 shadow-2xl border border-gray-100 dark:border-gray-800">
                            <div className="flex items-center gap-4 mb-10">
                                <Activity className="w-6 h-6 text-indigo-600" />
                                <h3 className="text-2xl font-black tracking-tight">Clinical Interpretation</h3>
                            </div>
                            <div className="space-y-6">
                                <textarea
                                    rows={4}
                                    value={reportData.observations}
                                    onChange={e => setReportData({ ...reportData, observations: e.target.value })}
                                    className="w-full p-6 bg-gray-50 rounded-3xl outline-none font-medium text-sm border-transparent focus:border-indigo-500 border-2 transition-all"
                                    placeholder="Common Observations..."
                                />
                                <input
                                    value={reportData.conclusion}
                                    onChange={e => setReportData({ ...reportData, conclusion: e.target.value })}
                                    className="w-full p-6 bg-gray-50 rounded-3xl outline-none font-black text-sm border-transparent focus:border-indigo-500 border-2 transition-all"
                                    placeholder="Final Conclusion (e.g. CLINICALLY SIGNIFICANT)"
                                />
                            </div>
                        </section>

                        <div className="flex flex-col sm:flex-row gap-6">
                            <button
                                onClick={handleFinalize}
                                disabled={submitting}
                                className="flex-1 py-6 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-xs shadow-2xl transition-all flex items-center justify-center gap-4"
                            >
                                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                                Finalize Report
                            </button>
                            <button
                                onClick={handlePrint}
                                className="flex-1 py-6 bg-white text-gray-900 rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-4 shadow-xl border"
                            >
                                <FileText className="w-5 h-5 text-blue-600" />
                                Preview PDF
                            </button>
                        </div>
                    </div>

                    {/* Right Column: PDF Preview */}
                    <div className="w-full xl:w-[40%] relative">
                        <div className="sticky top-24">
                            <h3 className="text-[10px] uppercase font-black tracking-[0.3em] text-gray-400 mb-8 flex items-center gap-3">
                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                                Unified Preview
                            </h3>

                            <div id="report-a4-scale-parent" className="relative shadow-2xl rounded-sm overflow-hidden" style={{ aspectRatio: '1/1.414' }}>
                                <div
                                    id="report-a4-preview-container"
                                    className="absolute top-0 left-0 w-[794px] h-[1123px] bg-white text-black p-[40px] origin-top-left"
                                    style={{ transform: `scale(${previewScale})` }}
                                >
                                    <div id="report-a4-preview" className="h-full">
                                        {(() => {
                                            const primaryReq = requests[0];
                                            const FormatComponent = REPORT_FORMATS[selectedFormat];
                                            return FormatComponent ? (
                                                <FormatComponent
                                                    labDetails={labDetails}
                                                    labUser={labUser}
                                                    primaryReq={primaryReq}
                                                    requests={requests}
                                                    reportData={reportData}
                                                />
                                            ) : <div className="flex items-center justify-center h-full text-gray-500">Loading format...</div>;
                                        })()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

GenerateReport.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default GenerateReport;
