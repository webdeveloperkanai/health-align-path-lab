import React from 'react';

// --- Helper Components for all formats ---

const HeaderInfo = ({ labDetails, colorClass = 'text-black', borderClass = 'border-black' }) => (
    <header className={`text-center mb-5 pb-4 border-b-[3px] ${borderClass}`}>
        {labDetails?.logo_url && <img src={labDetails.logo_url} alt="Logo" className="h-16 mb-3 mx-auto object-contain" />}
        <h1 className={`text-2xl font-black uppercase tracking-widest ${colorClass}`}>{labDetails?.name || 'Diagnostic Laboratory'}</h1>
        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-2">{labDetails?.address}</p>
        <div className="flex flex-col items-center justify-center gap-1 mt-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            {labDetails?.phone && <p>Ph: {labDetails.phone}</p>}
            {labDetails?.email && <p>Email: {labDetails.email}</p>}
        </div>
        <div className={`inline-block mt-4 px-8 py-1.5 ${borderClass.replace('border-', 'bg-').replace('-600', '-50')} rounded-full border border-current`}>
            <p className={`text-[10px] font-black uppercase tracking-[0.3em] ${colorClass}`}>Medical Lab Report</p>
        </div>
    </header>
);

const PatientTable = ({ primaryReq, borderClass = 'border-gray-200' }) => {
    const reportDate = primaryReq?.created_at ? new Date(primaryReq.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A';
    return (
        <div className={`mb-5 grid grid-cols-2 gap-y-3 gap-x-12 pb-6 border-b-2 ${borderClass} text-[11px] font-medium`}>
            <div className="flex items-center justify-between"><span className="text-gray-400 uppercase font-black text-[9px] tracking-wider">Patient Name</span><span className="font-black uppercase">{primaryReq?.patient_name}</span></div>
            <div className="flex items-center justify-between"><span className="text-gray-400 uppercase font-black text-[9px] tracking-wider">Report ID</span><span className="font-black">#{primaryReq?.invoice_id || primaryReq?.id}</span></div>
            <div className="flex items-center justify-between"><span className="text-gray-400 uppercase font-black text-[9px] tracking-wider">Age / Gender</span><span className="font-black uppercase">{primaryReq?.patient_age}Y / {primaryReq?.patient_gender}</span></div>
            <div className="flex items-center justify-between"><span className="text-gray-400 uppercase font-black text-[9px] tracking-wider">Date</span><span className="font-black">{reportDate}</span></div>
        </div>
    );
};

const ResultsTable = ({ requests, reportData, themeColor = 'bg-black', textColor = 'text-white' }) => (
    <div className="flex-1 mt-6">
        <table className="w-full border-collapse border border-gray-300">
            <thead>
                <tr className={`${themeColor} ${textColor}`}>
                    <th className="py-2 px-3 text-left text-[9px] font-black uppercase tracking-widest border border-gray-300">Investigation</th>
                    <th className="py-2 px-3 text-center text-[9px] font-black uppercase tracking-widest w-28 border border-gray-300">Result</th>
                    <th className="py-2 px-3 text-left text-[9px] font-black uppercase tracking-widest w-24 border border-gray-300">Unit</th>
                    <th className="py-2 px-3 text-left text-[9px] font-black uppercase tracking-widest border border-gray-300">Ref. Range</th>
                </tr>
            </thead>
            <tbody className="text-[11px]">
                {requests.map((req) => {
                    const params = reportData.tests[req.id] || [];
                    if (params.length === 0) return null;
                    return (
                        <React.Fragment key={req.id}>
                            <tr className="bg-gray-100">
                                <td colSpan={4} className="py-2 px-3 font-black text-[10px] uppercase text-gray-700 tracking-widest border border-gray-300">
                                    {req.test_name}
                                </td>
                            </tr>
                            {params.map((p, i) => (
                                <tr key={i} className="">
                                    <td className="py-2 px-3 font-bold text-gray-800 border border-gray-300">{p.name}</td>
                                    <td className="py-2 px-3 text-center font-black text-black text-sm border border-gray-300">{p.result}</td>
                                    <td className="py-2 px-3 text-gray-500 font-medium border border-gray-300">{p.unit}</td>
                                    <td className="py-2 px-3 text-gray-400 italic text-[10px] border border-gray-300">{p.range}</td>
                                </tr>
                            ))}
                        </React.Fragment>
                    );
                })}
            </tbody>
        </table>
    </div>
);
interface ReportFormatProps {
    labDetails: any;
    labUser: any;
    primaryReq: any;
    requests: any[];
    reportData: {
        tests: { [key: string]: any[] };
        observations?: string;
        conclusion?: string;
    };
}

const Interpretation = ({ reportData, colorClass = 'text-blue-600' }) => (
    <div className="mt-12">
        {reportData.observations && (
            <div className="mb-6">
                <p className={`text-[10px] font-black uppercase tracking-widest ${colorClass} mb-2`}>Clinical Observations</p>
                <p className="text-sm font-medium leading-relaxed italic text-gray-700">{reportData.observations}</p>
            </div>
        )}
        {reportData.conclusion && (
            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-center">
                <div className="px-12 py-4 bg-gray-50 rounded-[2rem] border-2 border-gray-100">
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 text-center mb-1">Final Conclusion</p>
                    <p className="text-lg font-black uppercase text-center">{reportData.conclusion}</p>
                </div>
            </div>
        )}
    </div>
);

const VerificationFooter = ({ labDetails, primaryReq, colorClass = 'text-black' }) => {
    const qrData = typeof window !== 'undefined' ? `${window.location.origin}/reports/${primaryReq?.id}` : primaryReq?.id;
    return (
        <div className="absolute bottom-0 left-0 right-0 pt-6 flex justify-between items-end border-t border-gray-100 bg-white">
            <div className="text-center">
                <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(qrData)}`}
                    alt="QR"
                    className="w-16 h-16 border border-gray-100 mb-2 p-1"
                />
                <p className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter">Scan to Verify</p>
            </div>
            <div className="text-right pb-4">
                {/* Signature Line above name */}
                <div className={`w-32 h-px ${colorClass.replace('text-', 'bg-')} mb-2 ml-auto`} />
                <p className={`text-base font-black ${colorClass}`}>{labDetails?.pathologist_name || 'Medical Officer'}</p>
                <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">{labDetails?.pathologist_desig || 'Authorized Signatory'}</p>
                {labDetails?.pathologist_reg && <p className="text-[9px] text-gray-400 italic">Reg No: {labDetails.pathologist_reg}</p>}
            </div>
        </div>
    );
};

// 1. Classic Medical
export const ClassicMedical = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} />
            <PatientTable {...props} />
            <ResultsTable {...props} />
            <Interpretation {...props} />
        </div>
        <VerificationFooter {...props} />
    </div>
);

// 21. Professional B&W (Extreme Elegance)
export const ProfessionalBW = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative font-serif p-4 border-[12px] border-double border-black">
        <div className="pb-[150px]">
            <header className="text-center mb-6 pb-8 border-b-2 border-black">
                {props.labDetails?.logo_url && <img src={props.labDetails.logo_url} alt="Logo" className="h-20 mb-6 mx-auto grayscale invert" />}
                <h1 className="text-4xl font-black uppercase tracking-tight mb-2 italic">{props.labDetails?.name}</h1>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600 leading-relaxed max-w-lg mx-auto">{props.labDetails?.address}</p>
                <div className="flex justify-center gap-8 mt-4 text-[10px] font-black uppercase tracking-widest">
                    <span>{props.labDetails?.phone}</span>
                    <span className="w-1.5 h-1.5 bg-black rounded-full self-center" />
                    <span>{props.labDetails?.email}</span>
                </div>
            </header>
            <div className="border-2 border-black p-6 mb-8 bg-gray-50">
                <PatientTable {...props} borderClass="border-black/10" />
            </div>
            <ResultsTable {...props} themeColor="bg-black" textColor="text-white" />
            <Interpretation {...props} colorClass="text-black" />
        </div>
        <VerificationFooter {...props} colorClass="text-black" />
    </div>
);

// 2. Modern Minimalist
export const ModernMinimalist = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative font-light">
        <div className="pb-[150px]">
            <header className="mb-6 text-center pb-6 border-b border-gray-100">
                <h1 className="text-3xl font-black tracking-tighter uppercase">{props.labDetails?.name}</h1>
                <p className="text-[10px] uppercase tracking-widest text-gray-400 mt-1">{props.labDetails?.address}</p>
                <div className="flex flex-wrap justify-center gap-4 mt-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    {props.labDetails?.phone && <span>Ph: {props.labDetails.phone}</span>}
                    {props.labDetails?.email && <span>Email: {props.labDetails.email}</span>}
                </div>
            </header>
            <PatientTable {...props} borderClass="border-gray-100" />
            <ResultsTable {...props} themeColor="bg-gray-900" />
            <Interpretation {...props} colorClass="text-gray-900" />
        </div>
        <VerificationFooter {...props} />
    </div>
);

// 3. Corporate Blue
export const CorporateBlue = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-blue-600" borderClass="border-blue-600" />
            <PatientTable {...props} borderClass="border-blue-100" />
            <ResultsTable {...props} themeColor="bg-blue-600" />
            <Interpretation {...props} colorClass="text-blue-600" />
        </div>
        <VerificationFooter {...props} colorClass="text-blue-600" />
    </div>
);

// 4. Elegant Purple
export const ElegantPurple = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-purple-600" borderClass="border-purple-600" />
            <PatientTable {...props} borderClass="border-purple-100" />
            <ResultsTable {...props} themeColor="bg-purple-600" />
            <Interpretation {...props} colorClass="text-purple-600" />
        </div>
        <VerificationFooter {...props} colorClass="text-purple-600" />
    </div>
);

// 5. Clinical Green
export const ClinicalGreen = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-emerald-600" borderClass="border-emerald-600" />
            <PatientTable {...props} borderClass="border-emerald-100" />
            <ResultsTable {...props} themeColor="bg-emerald-600" />
            <Interpretation {...props} colorClass="text-emerald-600" />
        </div>
        <VerificationFooter {...props} colorClass="text-emerald-600" />
    </div>
);

// 6. Warm Orange
export const WarmOrange = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-orange-600" borderClass="border-orange-600" />
            <PatientTable {...props} borderClass="border-orange-100" />
            <ResultsTable {...props} themeColor="bg-orange-600" />
            <Interpretation {...props} colorClass="text-orange-600" />
        </div>
        <VerificationFooter {...props} colorClass="text-orange-600" />
    </div>
);

// 7. Professional Navy
export const ProfessionalNavy = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-slate-900" borderClass="border-slate-900" />
            <PatientTable {...props} borderClass="border-slate-200" />
            <ResultsTable {...props} themeColor="bg-slate-900" />
            <Interpretation {...props} colorClass="text-slate-900" />
        </div>
        <VerificationFooter {...props} colorClass="text-slate-900" />
    </div>
);

// 8. Fresh Teal
export const FreshTeal = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-teal-600" borderClass="border-teal-600" />
            <PatientTable {...props} borderClass="border-gray-200" />
            <ResultsTable {...props} themeColor="bg-teal-600" />
            <Interpretation {...props} colorClass="text-teal-600" />
        </div>
        <VerificationFooter {...props} colorClass="text-teal-600" />
    </div>
);

// 9. Bold Red
export const BoldRed = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-red-700" borderClass="border-red-700" />
            <PatientTable {...props} borderClass="border-gray-200" />
            <ResultsTable {...props} themeColor="bg-red-700" />
            <Interpretation {...props} colorClass="text-red-700" />
        </div>
        <VerificationFooter {...props} colorClass="text-red-700" />
    </div>
);

// 10. Luxury Gold
export const LuxuryGold = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-amber-600" borderClass="border-amber-600" />
            <PatientTable {...props} borderClass="border-gray-200" />
            <ResultsTable {...props} themeColor="bg-amber-600" />
            <Interpretation {...props} colorClass="text-amber-600" />
        </div>
        <VerificationFooter {...props} colorClass="text-amber-600" />
    </div>
);

// 11. Tech Gray
export const TechGray = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-gray-700" borderClass="border-gray-700" />
            <PatientTable {...props} borderClass="border-gray-200" />
            <ResultsTable {...props} themeColor="bg-gray-700" />
            <Interpretation {...props} colorClass="text-gray-700" />
        </div>
        <VerificationFooter {...props} colorClass="text-gray-700" />
    </div>
);

// 12. Vibrant Indigo
export const VibrantIndigo = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-indigo-600" borderClass="border-indigo-600" />
            <PatientTable {...props} borderClass="border-gray-200" />
            <ResultsTable {...props} themeColor="bg-indigo-600" />
            <Interpretation {...props} colorClass="text-indigo-600" />
        </div>
        <VerificationFooter {...props} colorClass="text-indigo-600" />
    </div>
);

// 13. Natural Olive
export const NaturalOlive = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <HeaderInfo {...props} colorClass="text-olive-700" borderClass="border-olive-700" />
            <PatientTable {...props} borderClass="border-gray-200" />
            <ResultsTable {...props} themeColor="bg-olive-700" />
            <Interpretation {...props} colorClass="text-olive-700" />
        </div>
        <VerificationFooter {...props} colorClass="text-olive-700" />
    </div>
);

// 14. Compact Dense
export const CompactDense = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative text-[9px]">
        <div className="pb-[150px]">
            <HeaderInfo {...props} />
            <PatientTable {...props} />
            <ResultsTable {...props} />
            <Interpretation {...props} />
        </div>
        <VerificationFooter {...props} />
    </div>
);

// 15. Spacious Airy
export const SpaciousAiry = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative gap-10">
        <div className="pb-[150px]">
            <HeaderInfo {...props} />
            <PatientTable {...props} />
            <ResultsTable {...props} />
            <Interpretation {...props} />
        </div>
        <VerificationFooter {...props} />
    </div>
);

// 16. Boxed Cards
export const BoxedCards = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative gap-6">
        <div className="pb-[150px] space-y-6">
            <HeaderInfo {...props} borderClass="border-gray-100" />
            <PatientTable {...props} borderClass="border-gray-100" />
            {props.requests.map(req => (
                <div key={req.id} className="border-2 border-gray-100 rounded-3xl p-6">
                    <h3 className="font-black uppercase text-xs mb-4 text-blue-600">{req.test_name}</h3>
                    <ResultsTable {...props} requests={[req]} themeColor="bg-transparent" textColor="text-gray-400" />
                </div>
            ))}
            <Interpretation {...props} />
        </div>
        <VerificationFooter {...props} />
    </div>
);

// 17. Horizontal Layout
export const HorizontalLayout = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <div className="flex justify-between items-center mb-10 pb-6 border-b-4 border-black">
                <h1 className="text-3xl font-black uppercase tracking-tighter">{props.labDetails?.name}</h1>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Medical Report</p>
            </div>
            <PatientTable {...props} borderClass="border-black" />
            <ResultsTable {...props} />
            <Interpretation {...props} />
        </div>
        <VerificationFooter {...props} />
    </div>
);

// 18. Gradient Headers
export const GradientHeaders = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 rounded-[2rem] text-white mb-8">
                <h1 className="text-2xl font-black uppercase">{props.labDetails?.name}</h1>
                <p className="text-xs opacity-80 mt-1">{props.labDetails?.address}</p>
            </div>
            <PatientTable {...props} borderClass="border-gray-200" />
            <ResultsTable {...props} themeColor="bg-indigo-600" />
            <Interpretation {...props} colorClass="text-indigo-600" />
        </div>
        <VerificationFooter {...props} colorClass="text-indigo-600" />
    </div>
);

// 19. Borderless Clean
export const BorderlessClean = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative">
        <div className="pb-[150px]">
            <header className="mb-10 text-center">
                <h1 className="text-4xl font-black tracking-tight">{props.labDetails?.name}</h1>
            </header>
            <PatientTable {...props} borderClass="border-gray-200" />
            <ResultsTable {...props} themeColor="bg-transparent" textColor="text-black" />
            <Interpretation {...props} colorClass="text-black" />
        </div>
        <VerificationFooter {...props} />
    </div>
);

// 20. Classic Letterhead
export const ClassicLetterhead = (props: ReportFormatProps) => (
    <div className="h-full flex flex-col relative pt-20">
        <div className="pb-[150px]">
            <PatientTable {...props} />
            <ResultsTable {...props} themeColor="bg-gray-100" textColor="text-black" />
            <Interpretation {...props} colorClass="text-black" />
        </div>
        <VerificationFooter {...props} />
    </div>
);

export const REPORT_FORMAT_NAMES = {
    classic_medical: 'Classic Medical',
    modern_minimalist: 'Modern Minimal',
    corporate_blue: 'Corporate Blue',
    elegant_purple: 'Elegant Purple',
    clinical_green: 'Clinical Green',
    warm_orange: 'Warm Orange',
    professional_navy: 'Professional Navy',
    fresh_teal: 'Fresh Teal',
    bold_red: 'Bold Red',
    luxury_gold: 'Luxury Gold',
    tech_gray: 'Tech Gray',
    vibrant_indigo: 'Vibrant Indigo',
    natural_olive: 'Natural Olive',
    compact_dense: 'Compact Dense',
    spacious_airy: 'Spacious Airy',
    boxed_cards: 'Boxed Cards',
    horizontal_layout: 'Horizontal Layout',
    gradient_headers: 'Gradient Headers',
    borderless_clean: 'Borderless Clean',
    classic_letterhead: 'Classic Letterhead',
    professional_bw: 'Professional B&W'
} as const;

export type ReportFormat = keyof typeof REPORT_FORMAT_NAMES;

export const REPORT_FORMATS = {
    classic_medical: ClassicMedical,
    modern_minimalist: ModernMinimalist,
    corporate_blue: CorporateBlue,
    elegant_purple: ElegantPurple,
    clinical_green: ClinicalGreen,
    warm_orange: WarmOrange,
    professional_navy: ProfessionalNavy,
    fresh_teal: FreshTeal,
    bold_red: BoldRed,
    luxury_gold: LuxuryGold,
    tech_gray: TechGray,
    vibrant_indigo: VibrantIndigo,
    natural_olive: NaturalOlive,
    compact_dense: CompactDense,
    spacious_airy: SpaciousAiry,
    boxed_cards: BoxedCards,
    horizontal_layout: HorizontalLayout,
    gradient_headers: GradientHeaders,
    borderless_clean: BorderlessClean,
    classic_letterhead: ClassicLetterhead,
    professional_bw: ProfessionalBW
};
