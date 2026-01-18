import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Phone, Mail, Loader2, CheckCircle, ShieldCheck, Calendar, Download, QrCode, ArrowRight, ExternalLink } from 'lucide-react';
import { apiService } from '../lib/ApiService';

interface BookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    itemData: {
        id: string | number;
        name: string;
        category: string;
    };
    onSuccess: () => void;
}

export default function BookingModal({ isOpen, onClose, itemData, onSuccess }: BookingModalProps) {
    const [loading, setLoading] = useState(false);
    const [isSuccessfullyBooked, setIsSuccessfullyBooked] = useState(false);
    const [orderId, setOrderId] = useState<number | string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        date: ''
    });
    const [error, setError] = useState<string | null>(null);

    const APP_LINK = "https://play.google.com/store/apps/details?id=com.devsecit.healthalign";
    const QR_CODE_URL = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(APP_LINK)}`;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.phone || !formData.date) {
            setError('Please provide your name, phone number, and preferred date.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Determine table based on category
            let table = 'appointments';
            if (itemData.category === 'medicine') table = 'medicine_orders';
            if (itemData.category === 'lab_test') table = 'lab_bookings';
            if (itemData.category === 'chamber' || itemData.category === 'lab') table = 'facility_inquiries';

            const res = await apiService.create(table, {
                customer_name: formData.name,
                customer_phone: formData.phone,
                customer_email: formData.email,
                booking_date: formData.date,
                item_id: itemData.id,
                item_name: itemData.name,
                category: itemData.category,
                status: 'pending'
            });

            if (res.err) {
                throw new Error(res.msg || 'Failed to submit request');
            }

            // Use the returned ID or fallback to a random one if API doesn't return ID immediately
            setOrderId(res.id || Math.floor(100000 + Math.random() * 900000));
            setIsSuccessfullyBooked(true);
            onSuccess();
        } catch (err: any) {
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-gray-950/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-xl bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
            >
                <button
                    onClick={onClose}
                    className="absolute right-6 top-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors z-10"
                >
                    <X className="w-5 h-5 text-gray-400" />
                </button>

                <div className="p-8 sm:p-12 overflow-y-auto max-h-[90vh]">
                    <AnimatePresence mode="wait">
                        {!isSuccessfullyBooked ? (
                            <motion.div
                                key="form"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                            >
                                <div className="mb-8">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary-500">Secure Checkout</span>
                                        <ShieldCheck className="w-3 h-3 text-primary-500" />
                                    </div>
                                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Complete your request</h2>
                                    <p className="text-gray-500 dark:text-gray-400 mt-2">
                                        Requesting for: <span className="font-bold text-gray-900 dark:text-white">{itemData.name}</span>
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                                            <div className="relative">
                                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="Enter your full name"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-gray-900 dark:text-white outline-none"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                                            <div className="relative">
                                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                <input
                                                    type="tel"
                                                    required
                                                    placeholder="Enter your phone number"
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-gray-900 dark:text-white outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1">Preferred Date</label>
                                            <div className="relative">
                                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                                                <input
                                                    type="date"
                                                    required
                                                    min={new Date().toISOString().split('T')[0]}
                                                    value={formData.date}
                                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-gray-900 dark:text-white outline-none appearance-none"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1">Email Address (Optional)</label>
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                <input
                                                    type="email"
                                                    placeholder="Enter your email address"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-gray-900 dark:text-white outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-xl">
                                            <p className="text-sm text-red-500 font-medium">{error}</p>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-5 bg-primary-500 text-white font-bold rounded-2xl hover:bg-primary-600 active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-xl shadow-primary-500/20 disabled:opacity-50 mt-4"
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Processing Securely...
                                            </>
                                        ) : (
                                            <>
                                                Confirm & Pay
                                                <ArrowRight className="w-5 h-5" />
                                            </>
                                        )}
                                    </button>

                                    <p className="text-[10px] text-center text-gray-400 font-medium px-8 italic">
                                        By continuing, you agree to our terms of service and allow Health Align to contact you regarding this booking.
                                    </p>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-4"
                            >
                                <div className="w-24 h-24 bg-green-500/10 border border-green-500/20 rounded-3xl flex items-center justify-center mx-auto mb-8">
                                    <CheckCircle className="w-12 h-12 text-green-500" />
                                </div>

                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight mb-2">Booking Confirmed!</h2>
                                <div className="inline-block px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl mb-8">
                                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Order Reference: <span className="text-gray-900 dark:text-white">#{orderId}</span></p>
                                </div>

                                <div className="bg-primary-500/5 dark:bg-primary-500/10 rounded-[2.5rem] p-8 border border-primary-500/10 mb-8">
                                    <div className="flex flex-col md:flex-row items-center gap-8 justify-center">
                                        <div className="p-4 bg-white rounded-3xl shadow-xl">
                                            <img
                                                src={QR_CODE_URL}
                                                alt="Download App QR"
                                                className="w-32 h-32"
                                            />
                                        </div>
                                        <div className="text-left space-y-4 max-w-xs">
                                            <h3 className="font-bold text-gray-900 dark:text-white text-xl leading-tight">Manage your booking on the go</h3>
                                            <p className="text-sm text-gray-500 leading-relaxed font-medium">Scan the QR code or click below to download the Health Align app for real-time tracking.</p>
                                            <a
                                                href={APP_LINK}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-bold text-sm hover:scale-105 transition-all shadow-lg"
                                            >
                                                <Download className="w-4 h-4" />
                                                Get the App
                                            </a>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={onClose}
                                    className="text-sm font-bold text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                                >
                                    Dismiss and return
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
