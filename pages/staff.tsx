import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Plus, Search, ShieldCheck, Trash2,
    ChevronLeft, Mail, Phone, User as UserIcon
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';

const LabStaff: NextPageWithLayout = () => {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [staffList, setStaffList] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [newStaff, setNewStaff] = useState({
        name: '',
        phone: '',
        role: 'technician'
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
            fetchStaff(parsedUser.lab_id || parsedUser.lab?.id || parsedUser.id);
        } catch (e) {
            router.push('');
        }
    }, []);

    const fetchStaff = async (labId: any) => {
        setLoading(true);
        try {
            const res = await apiService.read('lab_staff', `lab_id = ${labId}`);
            if (!res.err) {
                setStaffList(res.data || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddStaff = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const payload = {
                lab_id: user.lab_id || user.lab?.id || user.id,
                name: newStaff.name,
                phone: newStaff.phone,
                role: newStaff.role,
                status: 'active',
                created_at: new Date().toISOString()
            };

            const res = await apiService.create('lab_staff', payload);
            if (!res.err) {
                toast.success("Staff added successfully");
                fetchStaff(user.lab_id || user.lab?.id || user.id);
                setIsAddModalOpen(false);
                setNewStaff({ name: '', phone: '', role: 'technician' });
            } else {
                toast.error(res.msg || "Failed to add staff");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteStaff = async (staffId: string) => {
        if (!confirm("Are you sure you want to remove this staff member?")) return;
        try {
            const res = await apiService.delete('lab_staff', staffId);
            if (!res.err) {
                toast.success("Staff removed");
                fetchStaff(user.lab_id || user.lab?.id || user.id);
            } else {
                toast.error("Failed to remove staff");
            }
        } catch (e) {
            toast.error("Error deleting staff");
        }
    };

    const filteredStaff = staffList.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.phone.includes(searchQuery)
    );

    if (loading && !user) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;

    return (
        <>
            <Head>
                <title>Staff Management | Lab Portal</title>
            </Head>

            {/* Navbar Removed */}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-black mb-2">Lab Staff</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">Manage technicians and admin access for {user?.lab?.name}.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-orange-500/20 transition-all"
                >
                    <Plus className="w-5 h-5" />
                    Add New Staff
                </button>
            </div>

            {/* Search */}
            <div className="mb-8 relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search staff..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 focus:ring-2 focus:ring-orange-500/20 outline-none font-medium transition-all shadow-sm"
                />
            </div>

            {/* Staff List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                    {filteredStaff.map((staff) => (
                        <motion.div
                            key={staff.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => handleDeleteStaff(staff.id)}
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                    title="Remove Staff"
                                    disabled={staff.id === user.id} // Prevent self-delete
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="flex items-center gap-4 mb-4">
                                <div className="h-14 w-14 bg-orange-50 dark:bg-orange-900/20 text-orange-600 rounded-full flex items-center justify-center font-black text-xl">
                                    {staff.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold flex items-center gap-2">
                                        {staff.name}
                                        {staff.role === 'owner' && <ShieldCheck className="w-4 h-4 text-blue-500" />}
                                    </h3>
                                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                                        {staff.role}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                                    <Phone className="w-4 h-4 text-gray-400" />
                                    {staff.phone}
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                                    Active
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>


            {/* Add Staff Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                            onClick={() => setIsAddModalOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 100, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 100, scale: 0.95 }}
                            className="fixed inset-x-4 bottom-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[500px] bg-white dark:bg-gray-900 rounded-[2.5rem] p-8 z-50 shadow-2xl"
                        >
                            <h2 className="text-2xl font-black mb-6">Add Staff Member</h2>

                            <form onSubmit={handleAddStaff} className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Full Name</label>
                                    <div className="relative">
                                        <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            required
                                            value={newStaff.name}
                                            onChange={e => setNewStaff({ ...newStaff, name: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/20"
                                            placeholder="Staff Name"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="tel"
                                            required
                                            value={newStaff.phone}
                                            onChange={e => setNewStaff({ ...newStaff, phone: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/20"
                                            placeholder="10 digit number"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Role</label>
                                    <select
                                        value={newStaff.role}
                                        onChange={e => setNewStaff({ ...newStaff, role: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-orange-500/20 appearance-none"
                                    >
                                        <option value="technician">Technician</option>
                                        <option value="receptionist">Receptionist</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-orange-500/20 transition-all disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Adding...' : 'Add Staff'}
                                </button>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

LabStaff.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default LabStaff;
