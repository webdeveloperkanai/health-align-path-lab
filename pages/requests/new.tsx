import { useState, useEffect, useRef, useMemo } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FlaskConical, User, Phone, MapPin, Search,
    ArrowLeft, Save, Plus, X, Loader2, IndianRupee,
    Printer, Download, Trash2, Calendar, ShoppingCart,
    CheckCircle2, AlertCircle, Eye, Mail, Info, CreditCard, Banknote, Globe,
    Stethoscope
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { formatCurrency } from '@/utils/formatters';

const NewLabRequest: NextPageWithLayout = () => {
    const router = useRouter();
    const invoiceRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const catalogRef = useRef<HTMLDivElement>(null);
    const modalPhoneRef = useRef<HTMLInputElement>(null);

    const [labUser, setLabUser] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [searchingUser, setSearchingUser] = useState(false);
    const [tests, setTests] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Online' | 'Card'>('Cash');
    const [activeIndex, setActiveIndex] = useState(-1);
    const [showPatientModal, setShowPatientModal] = useState(false);
    const [currentInvoiceId, setCurrentInvoiceId] = useState('');
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);
    const phoneInputRef = useRef<HTMLInputElement>(null);

    // Doctor Suggestion State
    const [doctors, setDoctors] = useState<any[]>([]);
    const [showDoctorSuggestions, setShowDoctorSuggestions] = useState(false);

    // Agents State
    const [agents, setAgents] = useState<any[]>([]);
    const [selectedAgent, setSelectedAgent] = useState<any>(null);
    const [agentSearchQuery, setAgentSearchQuery] = useState('');
    const [showAgentSuggestions, setShowAgentSuggestions] = useState(false);
    const [agentPaymentMode, setAgentPaymentMode] = useState<'prepaid' | 'postpaid'>('postpaid');

    // Tax Settings State
    const [taxSettings, setTaxSettings] = useState({
        enabled: false,
        name: 'GST',
        percentage: 0
    });

    // Form State
    const [patientData, setPatientData] = useState({
        name: '',
        phone: '',
        age: '',
        gender: 'Male',
        doctor_name: '',
        address: ''
    });
    const [selectedTests, setSelectedTests] = useState<any[]>([]);

    useEffect(() => {
        const storedUser = localStorage.getItem('lab_user');
        if (!storedUser) {
            router.push('');
            return;
        }
        try {
            const parsedUser = JSON.parse(storedUser);
            setLabUser(parsedUser);
            const labId = parsedUser.lab_id || parsedUser.lab?.id || parsedUser.id;
            fetchLabTests(labId);
            fetchAgents(labId);

            // Get Lab Info for Filtering and Tax
            const fetchLabInfo = async () => {
                const res = await apiService.read('labs', `id = ${labId}`);
                if (!res.err && res.data && res.data[0]) {
                    const lab = res.data[0];
                    fetchDoctors(lab.city || '');
                    setTaxSettings({
                        enabled: lab.tax_enabled === 1 || lab.tax_enabled === true,
                        name: lab.tax_name || 'GST',
                        percentage: parseFloat(lab.tax_percentage) || 0
                    });
                }
            };
            fetchLabInfo();
        } catch (e) {
            router.push('');
        }
    }, [router]);
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (showSuccessPopup) {
                if (e.key === 'Escape') {
                    handleReset();
                }
                return;
            }
            if (e.ctrlKey && e.key.toLowerCase() === 'p') {
                e.preventDefault();
                phoneInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [showSuccessPopup]);

    const handleReset = () => {
        setShowSuccessPopup(false);
        setPatientData({ name: '', phone: '', age: '', gender: 'Male', address: '', doctor_name: '' });
        setSelectedTests([]);
        setSearchQuery('');
        setAgentSearchQuery('');
        setSelectedAgent(null);
        setShowAgentSuggestions(false);
        setShowDoctorSuggestions(false);
        setPaymentMethod('Cash');
        setAgentPaymentMode('postpaid');
        setTimeout(() => phoneInputRef.current?.focus(), 100);
    };

    const handlePrintDirectly = async (invId: string) => {
        try {
            const html2pdf = (await import('html2pdf.js')).default;
            const element = invoiceRef.current;
            const opt = {
                margin: [5, 5, 5, 5] as [number, number, number, number],
                filename: `Invoice_${invId}.pdf`,
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                    onclone: (clonedDoc: Document) => {
                        const links = clonedDoc.querySelectorAll('link[rel="stylesheet"]');
                        links.forEach(l => l.remove());
                        const svgs = clonedDoc.querySelectorAll('svg');
                        svgs.forEach(s => s.remove());
                        const elements = clonedDoc.querySelectorAll('*');
                        elements.forEach(el => {
                            ['class', 'id', 'className'].forEach(attr => {
                                const val = el.getAttribute(attr);
                                if (val && /lab/i.test(val)) el.setAttribute(attr, val.replace(/lab/gi, 'laboratory'));
                            });
                            const styleAttr = el.getAttribute('style');
                            if (styleAttr && /lab\(/i.test(styleAttr)) el.setAttribute('style', styleAttr.replace(/lab\(/gi, 'l_a_b('));
                        });
                        const styles = clonedDoc.querySelectorAll('style');
                        styles.forEach(style => {
                            if (/lab\(/i.test(style.innerHTML)) style.innerHTML = style.innerHTML.replace(/lab\(/gi, 'l_a_b(');
                        });
                    }
                },
                jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
            };

            // For direct print, we can use toPdf and then print
            await html2pdf().from(element).set(opt).toPdf().get('pdf').then((pdf: any) => {
                pdf.autoPrint();
                window.open(pdf.output('bloburl'), '_blank');
            });
            toast.success("Print dialog opened");
        } catch (error) {
            console.error("Print failed:", error);
            toast.error("Failed to trigger print");
        }
    };

    const fetchDoctors = async (city: string) => {
        try {
            const res = await apiService.read('users', `role = 'doctor'`);
            if (!res.err) {
                const cityLower = city.toLowerCase().trim();
                let filtered = (res.data || []);

                if (cityLower) {
                    filtered = filtered.filter((d: any) =>
                        (d.city || d.address || '').toLowerCase().includes(cityLower)
                    );
                }

                // Add "Self" option
                const selfOption = { id: 'self', name: 'Self', specialization: 'Direct Patient' };
                setDoctors([selfOption, ...filtered]);
            }
        } catch (e) {
            console.error("Failed to fetch doctors");
        }
    };

    const fetchAgents = async (labId: string) => {
        try {
            const res = await apiService.read('lab_agents', `lab_id = ${labId} AND status = 'active'`);
            if (!res.err) {
                setAgents(res.data || []);
            }
        } catch (e) {
            console.error("Failed to fetch agents");
        }
    };

    const filteredTests = useMemo(() => {
        return tests.filter(t =>
            (selectedCategory === 'All' || (t.category || 'General') === selectedCategory) &&
            (t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (t.category || '').toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }, [tests, searchQuery, selectedCategory]);

    // Keyboard Shortcuts & Navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (showPatientModal) return;

            // Ctrl+K to Search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                searchRef.current?.focus();
            }

            // Ctrl+Enter to Save
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                if (!loading && selectedTests.length > 0) {
                    if (!patientData.name || !patientData.phone || !patientData.age) {
                        setShowPatientModal(true);
                        setTimeout(() => modalPhoneRef.current?.focus(), 100);
                    } else {
                        handleSubmit();
                    }
                }
            }

            // Grid Navigation (2 columns)
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex(prev => Math.min(prev + 2, filteredTests.length - 1));
            }
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex(prev => Math.max(prev - 2, 0));
            }
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                setActiveIndex(prev => Math.min(prev + 1, filteredTests.length - 1));
            }
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setActiveIndex(prev => Math.max(prev - 1, 0));
            }

            if (e.key === 'Enter' && activeIndex !== -1 && document.activeElement === searchRef.current) {
                e.preventDefault();
                if (filteredTests[activeIndex]) {
                    handleAddTest(filteredTests[activeIndex]);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [loading, selectedTests, filteredTests, activeIndex, patientData, showPatientModal]);

    // Reset active index when search changes
    useEffect(() => {
        if (filteredTests.length > 0) {
            setActiveIndex(0);
        } else {
            setActiveIndex(-1);
        }
    }, [filteredTests]);

    // Mobile Lookup
    useEffect(() => {
        if (patientData.phone.length === 10) {
            lookupUser(patientData.phone);
        }
    }, [patientData.phone]);

    const lookupUser = async (phone: string) => {
        setSearchingUser(true);
        try {
            const res = await apiService.read('users', `phone = '${phone}' OR mobile = '${phone}'`);
            if (!res.err && res.data && res.data.length > 0) {
                const u = res.data[0];
                setPatientData(prev => ({
                    ...prev,
                    name: u.name || prev.name,
                    doctor_name: prev.doctor_name, // Keep current input or fetch history if needed
                    age: u.age || prev.age,
                    gender: u.gender || prev.gender || 'Male',
                    address: u.location || u.address || prev.address
                }));
                toast.info("Patient details auto-filled from registry");
            } else {
                const reqRes = await apiService.read('lab_requests', `patient_phone = '${phone}'`);
                if (!reqRes.err && reqRes.data && reqRes.data.length > 0) {
                    const r = reqRes.data[0];
                    setPatientData(prev => ({
                        ...prev,
                        name: r.patient_name || prev.name,
                        age: r.patient_age || prev.age || '',
                        gender: r.patient_gender || prev.gender || 'Male'
                    }));
                    toast.info("Patient details auto-filled from history");
                }
            }
        } catch (e) {
            console.error("Lookup failed:", e);
        } finally {
            setSearchingUser(false);
        }
    };

    const fetchLabTests = async (labId: any) => {
        try {
            const res = await apiService.read('lab_tests', `lab_id = ${labId}`);
            if (!res.err) setTests(res.data || []);
        } catch (e) {
            console.error(e);
        }
    };

    const handleAddTest = (test: any) => {
        if (selectedTests.find(t => t.id === test.id)) {
            toast.warning("Test already in bill");
            return;
        }
        setSelectedTests([...selectedTests, test]);
        setSearchQuery('');
        searchRef.current?.focus();
    };

    const handleRemoveTest = (id: any) => {
        setSelectedTests(selectedTests.filter(t => t.id !== id));
    };

    const subtotal = selectedTests.reduce((acc, t) => acc + parseFloat(t.price || 0), 0);
    const tax = taxSettings.enabled ? (subtotal * taxSettings.percentage) / 100 : 0;
    const total = subtotal + tax;

    const generatePdf = async (invoiceId?: string) => {
        if (!invoiceRef.current) return;
        setIsGeneratingPdf(true);
        try {
            const html2pdf = (await import('html2pdf.js')).default;
            const element = invoiceRef.current;
            const opt = {
                margin: [5, 5, 5, 5] as [number, number, number, number],
                filename: `Invoice_${invoiceId || new Date().getTime()}_${patientData.name.replace(/\s+/g, '_')}.pdf`,
                image: { type: 'jpeg' as const, quality: 0.98 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                    onclone: (clonedDoc: Document) => {
                        const links = clonedDoc.querySelectorAll('link[rel="stylesheet"]');
                        links.forEach(l => l.remove());
                        const svgs = clonedDoc.querySelectorAll('svg');
                        svgs.forEach(s => s.remove());
                        const elements = clonedDoc.querySelectorAll('*');
                        elements.forEach(el => {
                            ['class', 'id', 'className'].forEach(attr => {
                                const val = el.getAttribute(attr);
                                if (val && /lab/i.test(val)) el.setAttribute(attr, val.replace(/lab/gi, 'laboratory'));
                            });
                            const styleAttr = el.getAttribute('style');
                            if (styleAttr && /lab\(/i.test(styleAttr)) el.setAttribute('style', styleAttr.replace(/lab\(/gi, 'l_a_b('));
                        });
                        const styles = clonedDoc.querySelectorAll('style');
                        styles.forEach(style => {
                            if (/lab\(/i.test(style.innerHTML)) style.innerHTML = style.innerHTML.replace(/lab\(/gi, 'l_a_b(');
                        });
                    }
                },
                jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
            };
            await html2pdf().set(opt).from(element).save();
            toast.success("Invoice PDF downloaded");
        } catch (error) {
            console.error("PDF generation failed:", error);
            toast.error("Failed to generate PDF");
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        if (!patientData.name || !patientData.phone || !patientData.age) {
            setShowPatientModal(true);
            setTimeout(() => modalPhoneRef.current?.focus(), 100);
            return;
        }

        if (!patientData.doctor_name) {
            toast.warning("Please select or enter a Referral Doctor");
            return;
        }

        if (selectedTests.length === 0) {
            toast.warning("Please add at least one test");
            return;
        }

        setLoading(true);
        const labId = labUser?.lab_id || labUser?.id;

        try {
            const invoiceId = `INV-${Date.now().toString().slice(-8)}`;
            setCurrentInvoiceId(invoiceId);
            const subtotal = selectedTests.reduce((sum, t) => sum + (t.price || 0), 0);

            // Calculate Tax
            const taxAmount = taxSettings.enabled ? (subtotal * taxSettings.percentage) / 100 : 0;
            const totalBill = subtotal + taxAmount;

            // Calculate Agent Commission if applicable
            let totalCommission = 0;
            if (selectedAgent) {
                // Commission is usually on subtotal (before tax) or total? 
                // Mostly subtotal, but I'll use subtotal for now as it's common.
                totalCommission = (subtotal * (selectedAgent.commission_percentage || 0)) / 100;
            }

            const netLabIncome = totalBill - totalCommission;

            // 1. Create Lab Requests
            const promises = selectedTests.map(test => {
                const payload = {
                    lab_id: labId,
                    patient_name: patientData.name,
                    patient_phone: patientData.phone,
                    patient_age: patientData.age,
                    patient_gender: patientData.gender,
                    doctor_name: patientData.doctor_name,
                    test_id: test.id,
                    test_name: test.name,
                    status: 'pending_sample',
                    total_amount: test.price,
                    invoice_id: invoiceId,
                    chamber: test.chamber || 'Main',
                    payment_method: paymentMethod,
                    agent_id: selectedAgent?.id || null,
                    payment_mode: selectedAgent ? agentPaymentMode : null,
                    created_at: new Date().toISOString()
                };
                return apiService.create('lab_requests', payload);
            });

            await Promise.all(promises);

            // 2. Create Transaction Record
            const transactionPayload = {
                lab_id: labId,
                agent_id: selectedAgent?.id || null,
                invoice_id: invoiceId,
                patient_name: patientData.name,
                total_amount: totalBill,
                tax_amount: taxAmount,
                subtotal: subtotal,
                commission_amount: totalCommission,
                net_amount: netLabIncome,
                payment_mode: selectedAgent ? agentPaymentMode : 'none',
                type: 'credit',
                status: 'completed',
                created_at: new Date().toISOString()
            };

            await apiService.create('lab_transactions', transactionPayload);

            // 3. Update Agent Wallet if Postpaid
            if (selectedAgent && agentPaymentMode === 'postpaid') {
                const updatedWallet = Number(selectedAgent.wallet_balance || 0) + totalCommission;
                await apiService.update('lab_agents', `id = ${selectedAgent.id}`, {
                    wallet_balance: updatedWallet
                });
            }

            toast.success("Patient entry and invoice saved!");

            // Show success popup with options instead of auto-redirection
            setShowSuccessPopup(true);
        } catch (error) {
            console.error("Submission error:", error);
            toast.error("Failed to process requests");
        } finally {
            setLoading(false);
        }
    };

    const categories = ['All', ...Array.from(new Set(tests.map(t => t.category || 'General')))];

    return (
        <>
            <Head>
                <title>Create Lab Request | HealthAlign POS</title>
            </Head>

            <div className="flex flex-col lg:flex-row gap-8 h-[calc(100vh-140px)]">
                {/* Left Section: Catalog and Form */}
                <div className="flex-1 overflow-y-auto pr-4 scrollbar-hide">
                    <div className="mb-8 flex items-center justify-between">
                        <button
                            onClick={() => router.back()}
                            className="flex items-center text-gray-500 hover:text-black font-bold text-xs uppercase tracking-widest transition-all"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back
                        </button>
                        <h1 className="text-2xl font-black">New Registration</h1>
                    </div>

                    {/* Patient Form */}
                    <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl mb-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                                <User className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-lg font-black">Patient Information</h2>
                            {searchingUser && <Loader2 className="w-4 h-4 animate-spin text-orange-500 ml-auto" />}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        ref={phoneInputRef}
                                        type="tel"
                                        maxLength={10}
                                        value={patientData.phone}
                                        onChange={e => setPatientData({ ...patientData, phone: e.target.value.replace(/\D/g, '') })}
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                        placeholder="10 digit mobile"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="text"
                                        value={patientData.name}
                                        onChange={e => setPatientData({ ...patientData, name: e.target.value })}
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                        placeholder="Patient Name"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Age</label>
                                    <input
                                        type="number"
                                        value={patientData.age}
                                        onChange={e => setPatientData({ ...patientData, age: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                        placeholder="Years"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Gender</label>
                                    <select
                                        value={patientData.gender}
                                        onChange={e => setPatientData({ ...patientData, gender: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                    >
                                        <option>Male</option>
                                        <option>Female</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2 relative">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Referred By (Doctor)</label>
                                <div className="relative">
                                    <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="text"
                                        value={patientData.doctor_name}
                                        onFocus={() => setShowDoctorSuggestions(true)}
                                        onBlur={() => setTimeout(() => setShowDoctorSuggestions(false), 200)}
                                        onChange={e => setPatientData({ ...patientData, doctor_name: e.target.value })}
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                        placeholder="Doctor Name"
                                    />
                                    {showDoctorSuggestions && doctors.length > 0 && (
                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl z-50 max-h-48 overflow-y-auto border border-gray-100 dark:border-gray-700">
                                            {doctors
                                                .filter(d => d.name.toLowerCase().includes(patientData.doctor_name.toLowerCase()))
                                                .map(doc => (
                                                    <button
                                                        key={doc.id}
                                                        onClick={() => setPatientData(prev => ({ ...prev, doctor_name: doc.name }))}
                                                        className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between group"
                                                    >
                                                        <div>
                                                            <p className="text-xs font-black">{doc.name}</p>
                                                            <p className="text-[9px] text-gray-400 uppercase tracking-wider">{doc.specialization || 'General Physician'}</p>
                                                        </div>
                                                        <Plus className="w-3 h-3 text-gray-300 group-hover:text-orange-500" />
                                                    </button>
                                                ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Agent Selection */}
                            {agents.length > 0 && (
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Referred By (Agent)</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="text"
                                            value={selectedAgent ? selectedAgent.name : agentSearchQuery}
                                            onFocus={() => setShowAgentSuggestions(true)}
                                            onBlur={() => setTimeout(() => setShowAgentSuggestions(false), 200)}
                                            onChange={e => {
                                                setAgentSearchQuery(e.target.value);
                                                setSelectedAgent(null);
                                            }}
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                            placeholder="Search by name or phone..."
                                        />
                                        {showAgentSuggestions && (
                                            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl z-50 max-h-48 overflow-y-auto border border-gray-100 dark:border-gray-700">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedAgent(null);
                                                        setAgentSearchQuery('');
                                                    }}
                                                    className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between group border-b border-gray-100 dark:border-gray-700"
                                                >
                                                    <div>
                                                        <p className="text-xs font-black">No Agent</p>
                                                        <p className="text-[9px] text-gray-400 uppercase tracking-wider">Walk-in Patient</p>
                                                    </div>
                                                    <X className="w-3 h-3 text-gray-300 group-hover:text-orange-500" />
                                                </button>
                                                {agents
                                                    .filter(a =>
                                                        a.name.toLowerCase().includes(agentSearchQuery.toLowerCase()) ||
                                                        a.phone.includes(agentSearchQuery)
                                                    )
                                                    .map(agent => (
                                                        <button
                                                            type="button"
                                                            key={agent.id}
                                                            onClick={() => {
                                                                setSelectedAgent(agent);
                                                                setAgentSearchQuery('');
                                                            }}
                                                            className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between group"
                                                        >
                                                            <div>
                                                                <p className="text-xs font-black">{agent.name}</p>
                                                                <p className="text-[9px] text-gray-400 uppercase tracking-wider">{agent.phone}</p>
                                                            </div>
                                                            <Plus className="w-3 h-3 text-gray-300 group-hover:text-orange-500" />
                                                        </button>
                                                    ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Agent Payment Mode Selection */}
                            {selectedAgent && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Agent Payment Mode</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setAgentPaymentMode('postpaid')}
                                            className={`flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all ${agentPaymentMode === 'postpaid'
                                                ? 'bg-orange-50 border-orange-500 text-orange-600'
                                                : 'bg-gray-50 border-transparent text-gray-400 grayscale'
                                                }`}
                                        >
                                            <div className={`p-1 rounded-full ${agentPaymentMode === 'postpaid' ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                                                <CreditCard className="w-3 h-3" />
                                            </div>
                                            <span className="text-xs font-black uppercase tracking-wider">Postpaid</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setAgentPaymentMode('prepaid')}
                                            className={`flex items-center justify-center gap-2 py-3 rounded-2xl border-2 transition-all ${agentPaymentMode === 'prepaid'
                                                ? 'bg-green-50 border-green-500 text-green-600'
                                                : 'bg-gray-50 border-transparent text-gray-400 grayscale'
                                                }`}
                                        >
                                            <div className={`p-1 rounded-full ${agentPaymentMode === 'prepaid' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                                                <Banknote className="w-3 h-3" />
                                            </div>
                                            <span className="text-xs font-black uppercase tracking-wider">Prepaid</span>
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-gray-400 font-bold px-2 italic">
                                        {agentPaymentMode === 'postpaid'
                                            ? '* Commission will be added to agent wallet'
                                            : '* Commission deducted upfront (Net lab income)'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Test Catalog */}
                    <div className="space-y-6">
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                            <div className="flex items-center gap-4">
                                <h2 className="text-xl font-black">Test Catalog</h2>
                                <span className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-lg text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    Arrow Keys to Navigate
                                </span>
                            </div>
                            <div className="relative w-full md:w-80">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    ref={searchRef}
                                    type="text"
                                    placeholder="Search tests..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl outline-none font-bold shadow-sm"
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all ${selectedCategory === cat
                                        ? 'bg-black text-white'
                                        : 'bg-white dark:bg-gray-800 text-gray-400 border border-gray-100 dark:border-gray-700 hover:text-black hover:border-black'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        <div ref={catalogRef} className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-20">
                            {filteredTests.map((test, index) => (
                                <motion.div
                                    key={test.id}
                                    onClick={() => handleAddTest(test)}
                                    className={`bg-white dark:bg-gray-900 p-5 rounded-3xl border transition-all flex items-center justify-between shadow-sm cursor-pointer ${activeIndex === index
                                        ? 'border-orange-500 ring-2 ring-orange-500/10 scale-[1.02] shadow-xl shadow-orange-500/5'
                                        : 'border-gray-100 dark:border-gray-800 group hover:border-orange-500'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform ${activeIndex === index ? 'bg-orange-500 text-white scale-110' : 'bg-gray-50 dark:bg-gray-800 text-orange-500 group-hover:scale-110'
                                            }`}>
                                            <FlaskConical className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-black text-sm">{test.name}</h3>
                                            <p className="text-[10px] font-black uppercase text-gray-400">{test.category || 'General'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="text-xs font-black">{formatCurrency(test.price)}</p>
                                            <p className="text-[9px] text-gray-400 font-bold uppercase">{test.turnaround_time || ''}</p>
                                        </div>
                                        <div className={`p-3 rounded-2xl transition-all ${selectedTests.find(t => t.id === test.id)
                                            ? 'bg-green-50 text-green-500'
                                            : activeIndex === index
                                                ? 'bg-orange-100 text-orange-600'
                                                : 'bg-orange-50 text-orange-500 group-hover:bg-orange-500 group-hover:text-white'
                                            }`}>
                                            {selectedTests.find(t => t.id === test.id) ? <CheckCircle2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Section: Invoice Sidebar */}
                <div className="w-full lg:w-[450px] flex flex-col h-full">
                    <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-2xl flex-1 flex flex-col overflow-hidden relative">
                        <div className="p-8 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <ShoppingCart className="w-6 h-6 text-orange-500" />
                                <h2 className="text-xl font-black">Current Bill</h2>
                            </div>
                            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-[10px] font-black uppercase text-gray-500">
                                {selectedTests.length} Items
                            </span>
                        </div>

                        {/* Items List */}
                        <div className="flex-1 overflow-y-auto p-8 space-y-4 scrollbar-hide">
                            <AnimatePresence initial={false}>
                                {selectedTests.map(test => (
                                    <motion.div
                                        key={test.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl relative group"
                                    >
                                        <div>
                                            <p className="font-bold text-sm text-gray-900 dark:text-white">{test.name}</p>
                                            <p className="text-[10px] font-black uppercase text-gray-400">{formatCurrency(test.price)}</p>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleRemoveTest(test.id); }}
                                            className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {selectedTests.length === 0 && (
                                <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-20">
                                    <ShoppingCart className="w-16 h-16 mb-4" />
                                    <p className="font-black text-xs uppercase tracking-widest">Cart is empty</p>
                                </div>
                            )}
                        </div>

                        {/* Payment Method Selector */}
                        <div className="px-8 py-4 border-t border-gray-50 dark:border-gray-800">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Payment Method</p>
                            <div className="grid grid-cols-3 gap-2">
                                {[
                                    { id: 'Cash', icon: Banknote },
                                    { id: 'Online', icon: Globe },
                                    { id: 'Card', icon: CreditCard }
                                ].map(method => (
                                    <button
                                        key={method.id}
                                        onClick={() => setPaymentMethod(method.id as any)}
                                        className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${paymentMethod === method.id
                                            ? 'bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-500/20'
                                            : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-400'
                                            }`}
                                    >
                                        <method.icon className="w-5 h-5" />
                                        <span className="text-[10px] font-black uppercase">{method.id}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Totals */}
                        <div className="p-8 bg-gray-50 dark:bg-gray-800/50">
                            <div className="space-y-3 mb-8">
                                <div className="flex justify-between text-sm font-bold text-gray-500">
                                    <span>Subtotal</span>
                                    <span>{formatCurrency(subtotal)}</span>
                                </div>
                                {taxSettings.enabled && (
                                    <div className="flex justify-between text-sm font-bold text-gray-500">
                                        <span>{taxSettings.name} ({taxSettings.percentage}%)</span>
                                        <span>{formatCurrency(tax)}</span>
                                    </div>
                                )}
                                <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-between">
                                    <span className="text-lg font-black">Total Payable</span>
                                    <span className="text-2xl font-black text-orange-500">{formatCurrency(total)}</span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => generatePdf()}
                                    disabled={selectedTests.length === 0 || isGeneratingPdf}
                                    className="flex-1 py-4 bg-gray-900 hover:bg-black text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all disabled:opacity-30"
                                >
                                    {isGeneratingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
                                    Print
                                </button>
                                <button
                                    onClick={() => handleSubmit()}
                                    disabled={loading || selectedTests.length === 0}
                                    className="flex-[2] py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-xl shadow-orange-500/20 transition-all disabled:opacity-30"
                                >
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    Save (Ctrl+Enter)
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Patient Modal */}
            <AnimatePresence>
                {showPatientModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowPatientModal(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden"
                        >
                            <div className="bg-orange-500 p-8 text-white relative">
                                <button
                                    onClick={() => setShowPatientModal(false)}
                                    className="absolute right-6 top-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                <div className="flex items-center gap-4 mb-2">
                                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                                        <User className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black">Missing Patient Info</h2>
                                        <p className="text-xs font-bold text-white/80 uppercase">Complete details to save request</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 space-y-6">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Mobile Number</label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                            <input
                                                ref={modalPhoneRef}
                                                type="tel"
                                                maxLength={10}
                                                value={patientData.phone}
                                                onChange={e => setPatientData({ ...patientData, phone: e.target.value.replace(/\D/g, '') })}
                                                className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                                placeholder="Mobile number"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Patient Full Name</label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                            <input
                                                type="text"
                                                value={patientData.name}
                                                onChange={e => setPatientData({ ...patientData, name: e.target.value })}
                                                className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                                placeholder="Full name"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Age</label>
                                            <input
                                                type="number"
                                                value={patientData.age}
                                                onChange={e => setPatientData({ ...patientData, age: e.target.value })}
                                                className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                                placeholder="Years"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Gender</label>
                                            <select
                                                value={patientData.gender}
                                                onChange={e => setPatientData({ ...patientData, gender: e.target.value })}
                                                className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/10"
                                            >
                                                <option>Male</option>
                                                <option>Female</option>
                                                <option>Other</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => {
                                        if (patientData.name && patientData.phone && patientData.age) {
                                            setShowPatientModal(false);
                                            handleSubmit();
                                        } else {
                                            toast.error("Please fill all fields");
                                        }
                                    }}
                                    className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-2xl font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 shadow-xl shadow-gray-200 dark:shadow-none transition-all"
                                >
                                    <Save className="w-4 h-4" />
                                    Save & Generate Invoice
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Hidden Invoice Template for PDF Generation */}
            <div className="fixed -left-[2000px] top-0">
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
                        .tally-value { font-size: 9px; font-weight: 900; margin: 0; color: #000; }
                    `}</style>

                    {/* Main Outer Border Wrapper */}
                    <div className="tally-border" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>

                        {/* Header Section: Lab & Invoice ID */}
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
                                    <p className="tally-value" style={{ fontSize: '12px' }}>#{currentInvoiceId || '---'}</p>
                                </div>
                                <div style={{ display: 'flex', gap: '20px' }}>
                                    <div>
                                        <p className="tally-label">Date:</p>
                                        <p className="tally-value">{new Date().toLocaleDateString('en-GB')}</p>
                                    </div>
                                    <div>
                                        <p className="tally-label">Time:</p>
                                        <p className="tally-value">{new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Patient Information Section */}
                        <div className="tally-border-b" style={{ display: 'flex', marginBottom: '10px' }}>
                            <div className="tally-border-r tally-cell" style={{ flex: 1.2 }}>
                                <p className="tally-label">Patient Name:</p>
                                <p className="tally-value" style={{ textTransform: 'uppercase' }}>{patientData.name || '---'}</p>
                            </div>
                            <div className="tally-border-r tally-cell" style={{ flex: 0.8 }}>
                                <p className="tally-label">Phone:</p>
                                <p className="tally-value">
                                    {patientData.phone
                                        ? `XXXXXX${patientData.phone.slice(-4)}`
                                        : '---'}
                                </p>
                            </div>
                            <div className="tally-border-r tally-cell" style={{ flex: 0.5 }}>
                                <p className="tally-label">Age/Sex:</p>
                                <p className="tally-value">{patientData.age}Y / {patientData.gender}</p>
                            </div>
                            <div className="tally-cell" style={{ flex: 1 }}>
                                <p className="tally-label">Ref By Doctor:</p>
                                <p className="tally-value" style={{ textTransform: 'uppercase' }}>{patientData.doctor_name || 'SELF'}</p>
                            </div>
                        </div>

                        {/* Inventory Table Header */}
                        <div className="tally-border-b" style={{ display: 'flex', backgroundColor: '#f2f2f2' }}>
                            <div className="tally-border-r" style={{ width: '40px', padding: '4px 8px', fontSize: '8px', fontWeight: '900' }}>Sl.</div>
                            <div className="tally-border-r" style={{ flex: 1, padding: '4px 8px', fontSize: '8px', fontWeight: '900' }}>PARTICULARS / TEST NAME</div>
                            <div className="tally-border-r" style={{ width: '60px', padding: '4px 8px', fontSize: '8px', fontWeight: '900', textAlign: 'center' }}>QTY</div>
                            <div style={{ width: '80px', padding: '4px 8px', fontSize: '8px', fontWeight: '900', textAlign: 'right' }}>AMOUNT</div>
                        </div>

                        {/* Inventory Table Rows */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            {selectedTests.map((test, idx) => (
                                <div key={idx} style={{ display: 'flex' }}>
                                    <div className="tally-border-r" style={{ width: '40px', padding: '2px 8px', fontSize: '9px', fontWeight: '700' }}>{idx + 1}</div>
                                    <div className="tally-border-r" style={{ flex: 1, padding: '2px 8px' }}>
                                        <p style={{ fontSize: '9px', fontWeight: '800', margin: 0, textTransform: 'uppercase' }}>{test.name}</p>
                                    </div>
                                    <div className="tally-border-r" style={{ width: '60px', padding: '2px 8px', fontSize: '9px', fontWeight: '700', textAlign: 'center' }}>1</div>
                                    <div style={{ width: '80px', padding: '2px 8px', fontSize: '9px', fontWeight: '900', textAlign: 'right' }}>{formatCurrency(test.price)}</div>
                                </div>
                            ))}
                            {/* Filler Space */}
                            <div style={{ flex: 1, display: 'flex' }}>
                                <div className="tally-border-r" style={{ width: '40px' }} />
                                <div className="tally-border-r" style={{ flex: 1 }} />
                                <div className="tally-border-r" style={{ width: '60px' }} />
                                <div style={{ width: '80px' }} />
                            </div>
                        </div>

                        {/* Totals Section */}
                        <div className="tally-border-t" style={{ display: 'flex', borderTop: '1px solid #000' }}>
                            <div className="tally-border-r" style={{ flex: 1, padding: '10px 15px' }}>
                                <p style={{ fontSize: '8px', fontWeight: '700', marginBottom: '2px' }}>Amount in words:</p>
                                <p style={{ fontSize: '8px', fontWeight: '900', fontStyle: 'italic', color: '#444' }}>
                                    Indian Rupees {total.toLocaleString('en-IN')} Only
                                </p>
                            </div>
                            <div style={{ width: '140px' }}>
                                <div className="tally-border-b" style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 8px' }}>
                                    <span style={{ fontSize: '9px', fontWeight: '700' }}>Subtotal:</span>
                                    <span style={{ fontSize: '9px', fontWeight: '900' }}>{formatCurrency(subtotal)}</span>
                                </div>
                                {taxSettings.enabled && (
                                    <div className="tally-border-b" style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 8px' }}>
                                        <span style={{ fontSize: '8px', fontWeight: '700' }}>{taxSettings.name} ({taxSettings.percentage}%):</span>
                                        <span style={{ fontSize: '9px', fontWeight: '900' }}>{formatCurrency(tax)}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', backgroundColor: '#f2f2f2' }}>
                                    <span style={{ fontSize: '10px', fontWeight: '900' }}>TOTAL</span>
                                    <span style={{ fontSize: '11px', fontWeight: '900' }}>{formatCurrency(total)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Footer / Terms Section */}
                        <div className="tally-border-t" style={{ borderTop: '1px solid #000', padding: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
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

                    {/* Bottom ID Tag */}
                    <div style={{ marginTop: '5px', display: 'flex', justifyContent: 'space-between', opacity: 0.5 }}>
                        <p style={{ fontSize: '6px', fontWeight: '700' }}>HealthAlign Ecosystem Node ID: {labUser?.id || 'GLOBAL-NODE'}</p>
                        <p style={{ fontSize: '6px', fontWeight: '700' }}>Generated by: {labUser?.name}</p>
                    </div>
                </div>
            </div>
            {/* Success Popup */}
            <AnimatePresence>
                {showSuccessPopup && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-white dark:bg-gray-900 w-full max-w-md rounded-[3rem] p-10 shadow-2xl overflow-hidden relative"
                        >
                            {/* Accent Design */}
                            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 to-amber-500" />

                            <div className="flex flex-col items-center text-center">
                                <div className="w-20 h-20 bg-orange-100 dark:bg-orange-500/10 rounded-[2rem] flex items-center justify-center mb-6">
                                    <CheckCircle2 className="w-10 h-10 text-orange-600 dark:text-orange-400" />
                                </div>
                                <h2 className="text-2xl font-black mb-2">Success!</h2>
                                <p className="text-gray-500 font-medium mb-8">Patient record saved successfully. Choose an action for the invoice.</p>

                                <div className="w-full space-y-4">
                                    <button
                                        onClick={async () => {
                                            await generatePdf(currentInvoiceId);
                                            handleReset();
                                        }}
                                        className="w-full py-5 bg-slate-900 hover:bg-black text-white rounded-[2rem] font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 transition-all group"
                                    >
                                        <Download className="w-4 h-4 text-orange-400 group-hover:scale-110 transition-transform" />
                                        Download PDF
                                    </button>

                                    <button
                                        onClick={async () => {
                                            await handlePrintDirectly(currentInvoiceId);
                                            handleReset();
                                        }}
                                        className="w-full py-5 bg-white hover:bg-gray-50 text-slate-900 border-2 border-slate-100 rounded-[2rem] font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 transition-all"
                                    >
                                        <Printer className="w-4 h-4 text-orange-500" />
                                        Print Directly
                                    </button>

                                    <button
                                        onClick={handleReset}
                                        className="w-full py-4 text-gray-400 hover:text-black font-black uppercase tracking-widest text-[10px] transition-all"
                                    >
                                        Dismiss (Esc)
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

NewLabRequest.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default NewLabRequest;
