import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/router';
import Head from 'next/head';
import {
    ArrowRight,
    Smartphone, ChevronLeft,
    Fingerprint, FlaskConical, User, Building2
} from 'lucide-react';
import Link from 'next/link';
import { apiService } from '@/lib/ApiService';

export default function LabLogin() {
    const router = useRouter();
    const [step, setStep] = useState<'phone' | 'otp' | 'register'>('phone');
    const [phone, setPhone] = useState('');
    const [registrationData, setRegistrationData] = useState({
        name: '',
        organization: ''
    });
    const [otp, setOtp] = useState(['', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [timer, setTimer] = useState(30);
    const [sentOtp, setSentOtp] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [existingUserId, setExistingUserId] = useState<string | null>(null);


    useEffect(() => {
        let interval: any;
        if (step === 'otp' && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    // Auto-focus first OTP input when OTP step is shown
    useEffect(() => {
        if (step === 'otp') {
            const firstOtpInput = document.getElementById('otp-0');
            if (firstOtpInput) {
                setTimeout(() => firstOtpInput.focus(), 100);
            }
        }
    }, [step]);

    const sendOtp = async (targetPhone: string) => {
        const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
        const apiKey = 'rQnSOZ9zXWz65BQQyUtoKEs0lmQoc3';
        const sender = '919531654447';
        const message = encodeURIComponent(`Hello! Your Health Align Lab verification code is *${generatedOtp}*. Do not share this code.\nHealth Align - Diagnostic Partners.`);
        const url = `https://whatsapp.devsecit.com/send-message?full=1&api_key=${apiKey}&sender=${sender}&number=91${targetPhone}&message=${message}&footer=Health%20Align`;

        try {
            await fetch(url, { mode: 'no-cors' });
            setSentOtp(generatedOtp);
            return true;
        } catch (err) {
            console.error('Failed to send OTP via client:', err);
            return false;
        }
    };

    const handlePhoneSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (phone.length < 10) return;
        setIsLoading(true);
        setError(null);

        try {
            // Check if staff exists
            // We just need to know if we should likely go to 'register' or just login, 
            // but for OTP flow, we always send OTP first.
            // In a real app, maybe we check if phone is registered to warn user, but here we just proceed.
            const success = await sendOtp(phone);
            if (success) {
                setStep('otp');
                setTimer(30);
            } else {
                setError('Failed to send verification code. Please try again.');
            }
        } catch (err) {
            console.error(err);
            setError("Connection failed");
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpChange = (value: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);

        if (value && index < 3) {
            document.getElementById(`otp-${index + 1}`)?.focus();
        }
    };

    const handleVerifyOtp = async () => {
        const enteredOtp = otp.join('');
        if (enteredOtp !== sentOtp) {
            setError('Invalid verification code. Please check and try again.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // Check against lab_staff table
            const staffRes = await apiService.read('lab_staff', `phone = '${phone}'`);

            if (staffRes.data && staffRes.data.length > 0) {
                const staff = staffRes.data[0];

                // Fetch associated Lab details
                const labRes = await apiService.read('labs', `id = ${staff.lab_id}`);
                const lab = labRes.data && labRes.data.length > 0 ? labRes.data[0] : null;

                if (!lab) {
                    // Should not happen if DB is consistent, but handle it
                    setError("Account error: No linked Lab found.");
                    setIsLoading(false);
                    return;
                }

                localStorage.setItem('lab_user', JSON.stringify({ ...staff, lab }));
                window.location.href = '/dashboard';
            } else {
                // New User -> Registration
                setExistingUserId(null);
                setIsLoading(false);
                setStep('register');
            }
        } catch (err: any) {
            console.error('Login error:', err);
            setError(err.message || 'Verification failed. Please try again.');
            setIsLoading(false);
        }
    };

    const handleRegistrationSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!registrationData.name || !registrationData.organization) {
            setError('Please fill in all details.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // 1. Create Lab (Organization)
            const labData = {
                name: registrationData.organization,
                phone: phone, // Lab Official Phone (same as owner for now)
                status: 'active',
                created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
            };

            const labCreateRes = await apiService.create('labs', labData);
            if (labCreateRes.err || !labCreateRes.id) throw new Error(labCreateRes.msg || 'Lab registration failed.');
            const newLabId = labCreateRes.id;

            // 2. Create Staff (Owner)
            const staffData = {
                lab_id: newLabId,
                name: registrationData.name,
                phone: phone,
                role: 'owner', // Default role
                status: 'active',
                created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
            };

            const staffCreateRes = await apiService.create('lab_staff', staffData);
            if (staffCreateRes.err || !staffCreateRes.id) throw new Error(staffCreateRes.msg || 'User registration failed.');

            // 3. Login
            localStorage.setItem('lab_user', JSON.stringify({ ...staffData, id: staffCreateRes.id, lab: { ...labData, id: newLabId } }));
            window.location.href = '/dashboard';

        } catch (err: any) {
            console.error('Registration error:', err);
            setError(err.message || 'Registration failed. Please try again.');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white font-sans selection:bg-orange-500/30 overflow-hidden relative text-gray-900 flex">
            <Head>
                <title>Lab Login | Health Align</title>
                <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
            </Head>

            {/* Desktop Left Side - Hero Section */}
            <div className="hidden md:flex w-1/2 relative bg-orange-50 items-center justify-center p-12 overflow-hidden">
                <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-20 [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
                <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-orange-50 to-transparent z-10" />
                <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-orange-50 to-transparent z-10" />

                {/* Decorative Blobs */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-200/40 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-200/30 rounded-full blur-[100px] animate-pulse delay-1000" />

                <div className="relative z-20 max-w-lg space-y-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center border border-orange-200"
                    >
                        <FlaskConical className="w-10 h-10 text-orange-600" />
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-6xl font-black uppercase tracking-tighter leading-none text-gray-900"
                    >
                        Diagnostic<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">Precision.</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-xl text-gray-600 font-medium leading-relaxed"
                    >
                        Streamline your lab operations with Health Align's advanced platform.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="grid grid-cols-2 gap-6"
                    >
                        <div className="p-4 rounded-2xl bg-white border border-orange-100">
                            <h3 className="text-2xl font-black text-gray-900 mb-1">10k+</h3>
                            <p className="text-xs text-orange-600 font-bold uppercase tracking-widest">Reports Daily</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white border border-orange-100">
                            <h3 className="text-2xl font-black text-gray-900 mb-1">99.9%</h3>
                            <p className="text-xs text-orange-600 font-bold uppercase tracking-widest">Uptime</p>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full md:w-1/2 relative bg-gray-50 flex flex-col justify-center">
                {/* Mobile Background (Hidden on Desktop) */}
                <div className="absolute inset-0 z-0 md:hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-gray-50" />
                    <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-20 [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
                </div>

                {/* Back Button - positioned absolutely relative to the parent container */}
                <Link href="/user" className="absolute top-6 left-6 z-50 p-2 rounded-full bg-white hover:bg-gray-100 border border-gray-200 transition-colors">
                    <ChevronLeft className="w-6 h-6 text-orange-600" />
                </Link>

                <div className="relative z-10 w-full max-w-md mx-auto px-8 py-12 flex flex-col min-h-screen md:min-h-0 md:justify-center">
                    <div className="mb-12 md:mb-16 pt-12 md:pt-0">
                        {/* Mobile Logo (Hidden on Desktop) */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center border border-orange-200 mb-10 md:hidden"
                        >
                            <FlaskConical className="w-8 h-8 text-orange-600" />
                        </motion.div>

                        <div className="space-y-4">
                            <motion.h1
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-5xl md:text-4xl font-black uppercase tracking-tighter leading-none text-gray-900"
                            >
                                Lab<br /><span className="text-orange-600">Access.</span>
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="text-gray-600 font-medium text-sm tracking-wide max-w-[240px] md:max-w-none md:text-base"
                            >
                                {step === 'register' ? 'Register your diagnostic center.' : 'Manage diagnostic tests and reports.'}
                            </motion.p>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {step === 'phone' && (
                            <motion.form
                                key="phone-ui"
                                initial={{ opacity: 0, y: 40 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -40 }}
                                onSubmit={handlePhoneSubmit}
                                className="space-y-8"
                            >
                                <div className="space-y-3">
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-600 ml-2">Registered Mobile</span>
                                    <div className="group relative">
                                        <div className="relative flex items-center bg-white border border-gray-200 rounded-[2.5rem] p-2 pr-6 transition-all group-focus-within:border-orange-500">
                                            <div className="bg-gray-50 rounded-3xl px-5 py-4 flex items-center space-x-2 border border-gray-200">
                                                <span className="text-sm font-black text-gray-600">+91</span>
                                            </div>
                                            <input
                                                type="tel"
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                                placeholder="Phone digits"
                                                className="flex-1 bg-transparent px-5 py-4 outline-none text-xl font-black tracking-tight placeholder:text-gray-300 text-gray-900"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <motion.button
                                    whileTap={{ scale: 0.98 }}
                                    disabled={phone.length < 10 || isLoading}
                                    type="submit"
                                    className="w-full relative group"
                                >
                                    <div className="absolute inset-0 bg-orange-600 rounded-[2.5rem] blur-xl opacity-40 group-hover:opacity-60 transition-opacity" />
                                    <div className="relative py-6 bg-orange-600 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center space-x-4 border border-orange-500">
                                        {isLoading ? (
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                <span>Continue</span>
                                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </div>
                                </motion.button>
                            </motion.form>
                        )}

                        {step === 'otp' && (
                            <motion.div
                                key="otp-ui"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                className="space-y-10"
                            >
                                <div className="grid grid-cols-4 gap-3">
                                    {otp.map((digit, idx) => (
                                        <input
                                            key={idx}
                                            id={`otp-${idx}`}
                                            type="tel"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(e.target.value, idx)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Backspace' && !digit && idx > 0) {
                                                    document.getElementById(`otp-${idx - 1}`)?.focus();
                                                }
                                            }}
                                            className="w-full aspect-square bg-white border border-gray-200 rounded-2xl text-center text-3xl font-black text-orange-600 outline-none focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                                        />
                                    ))}
                                </div>

                                <div className="flex items-center justify-between px-2">
                                    <div
                                        onClick={() => timer === 0 && sendOtp(phone).then(() => setTimer(30))}
                                        className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest cursor-pointer ${timer > 0 ? 'text-gray-400 border-gray-200' : 'text-orange-600 border-orange-500 bg-orange-50'}`}
                                    >
                                        {timer > 0 ? `Resend: ${timer}s` : 'Resend Now'}
                                    </div>
                                    <button
                                        onClick={() => setStep('phone')}
                                        className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center space-x-1 hover:text-gray-700"
                                    >
                                        <ChevronLeft className="w-3 h-3" />
                                        <span>Change Number</span>
                                    </button>
                                </div>

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="px-6 py-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-[10px] font-black uppercase tracking-widest text-center"
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                <motion.button
                                    whileTap={{ scale: 0.98 }}
                                    disabled={otp.some(d => !d) || isLoading}
                                    onClick={handleVerifyOtp}
                                    className="w-full relative group"
                                >
                                    <div className="absolute inset-0 bg-orange-600 rounded-[2.5rem] blur-2xl opacity-40 group-hover:opacity-60 transition-opacity" />
                                    <div className="relative py-6 bg-orange-600 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center space-x-4">
                                        {isLoading ? (
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                <span>Verify Code</span>
                                                <Fingerprint className="w-5 h-5" />
                                            </>
                                        )}
                                    </div>
                                </motion.button>
                            </motion.div>
                        )}

                        {step === 'register' && (
                            <motion.form
                                key="register-ui"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                onSubmit={handleRegistrationSubmit}
                                className="space-y-6"
                            >
                                <div className="space-y-2">
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-600 ml-2">Owner Full Name</span>
                                    <div className="relative flex items-center bg-white border border-gray-200 rounded-[2rem] p-4 transition-all focus-within:border-orange-500">
                                        <User className="w-5 h-5 text-orange-600 ml-2" />
                                        <input
                                            type="text"
                                            value={registrationData.name}
                                            onChange={(e) => setRegistrationData({ ...registrationData, name: e.target.value })}
                                            placeholder="Owner Name"
                                            className="flex-1 bg-transparent px-4 py-2 outline-none text-lg font-bold placeholder:text-gray-300 text-gray-900"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-600 ml-2">Lab Name</span>
                                    <div className="relative flex items-center bg-white border border-gray-200 rounded-[2rem] p-4 transition-all focus-within:border-orange-500">
                                        <Building2 className="w-5 h-5 text-orange-600 ml-2" />
                                        <input
                                            type="text"
                                            value={registrationData.organization}
                                            onChange={(e) => setRegistrationData({ ...registrationData, organization: e.target.value })}
                                            placeholder="City Diagnostics"
                                            className="flex-1 bg-transparent px-4 py-2 outline-none text-lg font-bold placeholder:text-gray-300 text-gray-900"
                                            required
                                        />
                                    </div>
                                </div>

                                <motion.button
                                    whileTap={{ scale: 0.98 }}
                                    disabled={isLoading}
                                    type="submit"
                                    className="w-full relative group mt-4"
                                >
                                    <div className="absolute inset-0 bg-orange-600 rounded-[2.5rem] blur-xl opacity-40 group-hover:opacity-60 transition-opacity" />
                                    <div className="relative py-6 bg-orange-600 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center space-x-4 border border-orange-500">
                                        {isLoading ? (
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                <span>Complete Registration</span>
                                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </div>
                                </motion.button>

                                <button
                                    type="button"
                                    onClick={() => setStep('phone')}
                                    className="w-full text-center text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
