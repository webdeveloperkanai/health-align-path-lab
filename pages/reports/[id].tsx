import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Loader2, ArrowLeft, Printer, FileText } from 'lucide-react';
import { apiService } from '../../../lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { REPORT_FORMATS, ReportFormat } from '../../../utils/report_formats';

const ViewReport: NextPageWithLayout = () => {
    const router = useRouter();
    const { id, print } = router.query;
    const [loading, setLoading] = useState(true);
    const [requests, setRequests] = useState<any[]>([]);
    const [reportData, setReportData] = useState({
        observations: '',
        conclusion: '',
        tests: {} as { [key: string]: any[] }
    });
    const [labDetails, setLabDetails] = useState<any>(null);
    const [labUser, setLabUser] = useState<any>(null);
    const [selectedFormat, setSelectedFormat] = useState<ReportFormat>('classic_medical');
    const [scale, setScale] = useState(1);

    useEffect(() => {
        if (router.isReady && id) {
            fetchReportData();
        }
    }, [router.isReady, id]);

    useEffect(() => {
        const updateScale = () => {
            const container = document.getElementById('report-container');
            if (container) {
                // A4 width is ~794px at 96PPI. 
                // We want to scale it to fit the container width, with some max limit.
                const parentWidth = container.parentElement?.parentElement?.offsetWidth || window.innerWidth;
                const maxWidth = Math.min(parentWidth - 40, 1000); // Max width 1000px or container width
                const ratio = maxWidth / 794;
                setScale(ratio);
            }
        };

        // Initial delay for layout
        const timer = setTimeout(updateScale, 100);
        window.addEventListener('resize', updateScale);
        return () => {
            window.removeEventListener('resize', updateScale);
            clearTimeout(timer);
        };
    }, []);

    useEffect(() => {
        // Auto-print if query param is present
        if (!loading && print === 'true' && requests.length > 0) {
            setTimeout(() => {
                handlePrint();
            }, 1000);
        }
    }, [loading, print, requests]);

    const fetchReportData = async () => {
        setLoading(true);
        try {
            // 1. Fetch the requested record
            const triggerRes = await apiService.read('lab_requests', `id = ${id}`);
            if (triggerRes.data && triggerRes.data.length > 0) {
                const triggerReq = triggerRes.data[0];

                // 2. Fetch grouped requests (Inventory ID or Patient+Time)
                let query = '';
                if (triggerReq.invoice_id) {
                    query = `invoice_id = '${triggerReq.invoice_id}'`;
                } else {
                    const dateStr = new Date(triggerReq.created_at).toISOString().split('T')[0];
                    query = `patient_phone = '${triggerReq.patient_phone}' AND created_at LIKE '${dateStr}%'`;
                }

                // Only include items that are part of the process (usually all for a final report)
                // But specifically we want those that have report_payload or related status
                query += ` AND status = 'completed'`;

                const allRes = await apiService.read('lab_requests', query);
                const allRequests = allRes.data || [triggerReq];
                setRequests(allRequests);

                // 3. Extract Report Data
                const initialTests: any = {};
                let globalObs = '';
                let globalConc = '';
                let theme = 'classic_medical';

                allRequests.forEach((req: any) => {
                    if (req.report_payload) {
                        try {
                            const parsed = JSON.parse(req.report_payload);
                            initialTests[req.id] = parsed.parameters || [];
                            if (parsed.observations) globalObs = parsed.observations;
                            if (parsed.conclusion) globalConc = parsed.conclusion;
                            if (parsed.theme) theme = parsed.theme;
                        } catch (e) { console.error("Parse error", e); }
                    }
                });

                setReportData({
                    observations: globalObs,
                    conclusion: globalConc,
                    tests: initialTests
                });
                setSelectedFormat(theme as ReportFormat);

                // 4. Fetch Lab Info
                if (triggerReq.lab_id) {
                    const labRes = await apiService.read('labs', `id = ${triggerReq.lab_id}`);
                    if (!labRes.err && labRes.data && labRes.data.length > 0) {
                        setLabDetails(labRes.data[0]);
                    }
                }

                // Set Lab User context (optional but might be needed for some formats)
                // In a public view link, we might not have localStorage user, but here we assume internal view.
                const stored = localStorage.getItem('lab_user');
                if (stored) {
                    setLabUser(JSON.parse(stored));
                }

            } else {
                toast.error("Report not found");
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to load report");
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = async () => {
        try {
            toast.info("Generating PDF...");
            const html2pdfModule = await import('html2pdf.js');
            const html2pdfLib = html2pdfModule.default || html2pdfModule;

            const element = document.getElementById('report-container');
            if (!element) {
                toast.error("Report content not found");
                return;
            }

            const opt = {
                margin: 0,
                filename: `Report_${requests[0]?.patient_name || 'Lab'}.pdf`,
                image: { type: 'jpeg' as const, quality: 1.0 },
                html2canvas: {
                    scale: 3,
                    useCORS: true,
                    letterRendering: true,
                    logging: false,
                    width: 790,
                    height: 1120,
                    windowWidth: 790,
                    windowHeight: 1120,
                    scrollY: 0,
                    scrollX: 0
                },
                jsPDF: {
                    unit: 'mm' as const,
                    format: 'a4' as const,
                    orientation: 'portrait' as const,
                    compress: true
                }
            };

            const originalScale = scale;
            setScale(1);

            await new Promise(resolve => setTimeout(resolve, 200));

            // USE WORKER API TO FORCE 1 PAGE
            const worker = (html2pdfLib as any)().set(opt).from(element).toPdf().get('pdf').then((pdf: any) => {
                const totalPages = pdf.internal.getNumberOfPages();
                if (totalPages > 1) {
                    for (let i = totalPages; i > 1; i--) {
                        pdf.deletePage(i);
                    }
                }
            }).save();

            await worker;

            setScale(originalScale);
            toast.success("PDF Downloaded - 1 Page Forced");
        } catch (error) {
            console.error("PDF Generation Error:", error);
            toast.error("Failed to generate PDF.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
            </div>
        );
    }

    if (requests.length === 0) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-gray-500">
                <FileText className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-xl font-bold">Report Not Found</p>
                <button onClick={() => router.back()} className="mt-4 text-blue-500 hover:underline">Go Back</button>
            </div>
        );
    }

    const primaryReq = requests[0];
    const FormatComponent = REPORT_FORMATS[selectedFormat] || REPORT_FORMATS['classic_medical'];

    return (
        <>
            <Head>
                <title>Report - {primaryReq.patient_name}</title>
                <style>{`
                    @page {
                        margin: 0;
                        size: A4 portrait;
                    }
                    /* Base Report Styles - Mandatory for both screen and PDF */
                    #report-container {
                        width: 790px !important; /* Safe-zone from 794px */
                        height: 1120px !important; /* Safe-zone from 1123px */
                        padding: 10mm !important; /* Reduced for better margin */
                        background: white !important;
                        line-height: 1.6 !important;
                        position: relative !important;
                        overflow: hidden !important;
                        box-sizing: border-box !important;
                    }
                    #report-container * {
                        line-height: inherit !important;
                    }
                    @media print {
                        .no-print {
                            display: none !important;
                        }
                        body {
                            background: white !important;
                            padding: 0 !important;
                            margin: 0 !important;
                        }
                        .min-h-screen {
                            min-height: auto !important;
                            padding-bottom: 0 !important;
                            background: white !important;
                        }
                        /* Remove scaling effect during print */
                        .shadow-2xl {
                            box-shadow: none !important;
                        }
                        [style*="transform: scale"] {
                            transform: scale(1) !important;
                            width: 100% !important;
                        }
                        #report-container {
                            width: 210mm !important;
                            height: 297mm !important;
                        }
                    }
                `}</style>
            </Head>

            <div className="min-h-screen bg-gray-100 dark:bg-gray-900 pb-20">
                {/* Toolbar */}
                <div className="bg-black text-white shadow-2xl border-b border-white/10 p-4 sticky top-0 z-[100] no-print">
                    <div className="max-w-7xl mx-auto flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => router.back()}
                                className="flex items-center text-gray-400 hover:text-white font-bold text-sm transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5 mr-2" />
                                BACK
                            </button>
                            <div className="h-6 w-px bg-white/20" />
                            <h1 className="text-sm font-black tracking-widest uppercase hidden sm:block">
                                Report Viewer: <span className="text-blue-400">{primaryReq.patient_name}</span>
                            </h1>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Browser Print - Often more reliable for direct printing */}
                            <button
                                onClick={() => window.print()}
                                className="px-4 py-2 border border-white/20 hover:bg-white/10 text-white rounded-lg font-bold text-[10px] uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2"
                            >
                                <Printer className="w-4 h-4" />
                                Direct Print
                            </button>

                            {/* PDF Download Button - High Visibility */}
                            <button
                                onClick={handlePrint}
                                className="px-8 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all active:scale-95"
                            >
                                <FileText className="w-4 h-4" />
                                Download PDF
                            </button>
                        </div>
                    </div>
                </div>

                {/* Viewer Area */}
                <div className="flex justify-center p-8 overflow-auto print:p-0">
                    <div
                        style={{
                            width: '794px',
                            minHeight: '1123px',
                            transformOrigin: 'top center',
                            transform: `scale(${scale})`
                        }}
                        className="shadow-2xl bg-white relative transition-transform duration-200 print:shadow-none print:transform-none print:w-full"
                    >
                        <div id="report-container" className="w-[794px] h-[1123px] bg-white p-[40px] text-black flex flex-col relative overflow-hidden print:w-full print:h-auto print:min-h-[297mm]">
                            <FormatComponent
                                labDetails={labDetails}
                                labUser={labUser}
                                primaryReq={primaryReq}
                                requests={requests}
                                reportData={reportData}
                            />
                        </div>
                    </div>
                </div>

                {/* Floating Action Button for Print */}
                <button
                    onClick={handlePrint}
                    className="fixed bottom-8 right-8 w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-50 group no-print"
                    title="Download PDF"
                >
                    <Printer className="w-8 h-8" />
                    <span className="absolute right-20 bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-xl">
                        Download Report PDF
                    </span>
                </button>
            </div>
        </>
    );
};

ViewReport.getLayout = function getLayout(page: ReactElement) {
    // We intentionally might NOT want the full sidebar layout for the report view to maximize screen space
    // But keeping it for consistency if preferred. For now, I'll return it WITHOUT the sidebar wrapper 
    // to give a "print preview" feel, or we can use LabLayout if user wants navigation.
    // Given the 404 was from a "View Report" action, a clean viewer is usually better.
    // However, the user might want to go back easily. I added a custom Back button toolbar.
    return page;
};

export default ViewReport;
