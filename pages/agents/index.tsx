import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Search, Plus, Edit2, Trash2, Phone,
    MapPin, Percent, Loader2, ChevronLeft, ChevronRight,
    UserPlus, X, Wallet
} from 'lucide-react';
import { apiService } from '@/lib/ApiService';
import { cloudinaryService } from '../../../lib/CloudinaryService';
import { toast } from 'react-toastify';
import type { ReactElement } from 'react';
import type { NextPageWithLayout } from '@/pages/_app';
import LabLayout from '@/components/lab/LabLayout';
import { formatCurrency } from '@/utils/formatters';

const LabAgents: NextPageWithLayout = () => {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [agents, setAgents] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(15);
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingAgent, setEditingAgent] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: '',
        commission_percentage: '20',
        wallet_balance: '0',
        photo_url: ''
    });
    const [saving, setSaving] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<any>(null);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('lab_user');
        if (!storedUser) {
            router.push('');
            return;
        }
        try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            fetchAgents(parsedUser.lab_id || parsedUser.lab?.id || parsedUser.id);
        } catch (e) {
            router.push('');
        }
    }, []);

    const fetchAgents = async (labId: any) => {
        setLoading(true);
        try {
            const res = await apiService.read('lab_agents', `lab_id = ${labId}`);
            if (!res.err) {
                setAgents(res.data || []);
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch agents');
        } finally {
            setLoading(false);
        }
    };

    const filteredAgents = agents.filter(a =>
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.phone.includes(searchQuery)
    );

    const totalPages = Math.ceil(filteredAgents.length / itemsPerPage);
    const paginatedAgents = filteredAgents.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, itemsPerPage]);

    const handleOpenForm = (agent?: any) => {
        if (agent) {
            setEditingAgent(agent);
            setFormData({
                name: agent.name || '',
                phone: agent.phone || '',
                address: agent.address || '',
                commission_percentage: agent.commission_percentage?.toString() || '10',
                wallet_balance: agent.wallet_balance?.toString() || '0',
                photo_url: agent.photo_url || ''
            });
        } else {
            setEditingAgent(null);
            setFormData({
                name: '',
                phone: '',
                address: '',
                commission_percentage: '20',
                wallet_balance: '0',
                photo_url: ''
            });
        }
        setShowFormModal(true);
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size should be less than 5MB');
            return;
        }

        setUploadingPhoto(true);
        try {
            const url = await cloudinaryService.upload(file);
            setFormData({ ...formData, photo_url: url });
            toast.success('Photo uploaded successfully');
        } catch (error) {
            console.error('Photo upload failed:', error);
            toast.error('Failed to upload photo');
        } finally {
            setUploadingPhoto(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.phone) {
            toast.warning('Name and phone are required');
            return;
        }
        if (formData.phone.length !== 10) {
            toast.warning('Phone must be 10 digits');
            return;
        }

        setSaving(true);
        try {
            const labId = user.lab_id || user.lab?.id || user.id;
            const payload = {
                lab_id: labId,
                name: formData.name,
                phone: formData.phone,
                address: formData.address,
                commission_percentage: parseFloat(formData.commission_percentage),
                wallet_balance: parseFloat(formData.wallet_balance || '0'),
                photo_url: formData.photo_url,
                status: 'active'
            };

            if (editingAgent) {
                await apiService.update('lab_agents', `id=${editingAgent.id}`, payload);
                toast.success('Agent updated successfully');
            } else {
                await apiService.create('lab_agents', payload);
                toast.success('Agent added successfully');
            }

            setShowFormModal(false);
            fetchAgents(labId);
        } catch (error) {
            toast.error('Failed to save agent');
        } finally {
            setSaving(false);
        }
    };
    const handleDelete = async (agent: any) => {
        try {
            await apiService.delete('lab_agents', `id=${agent.id}`);
            toast.success('Agent deleted');
            setDeleteConfirm(null);
            fetchAgents(user.lab_id || user.lab?.id || user.id);
        } catch (error) {
            toast.error('Failed to delete agent');
        }
    };

    if (loading && !user) return (
        <>
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        </>
    );

    return (
        <>
            <Head>
                <title>Agents | Lab Portal</title>
            </Head>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-blue-500 rounded-3xl shadow-xl shadow-blue-500/20 flex items-center justify-center">
                        <Users className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">Agents</h1>
                        <p className="text-gray-500 font-bold uppercase text-[10px] tracking-[0.2em] mt-1">Commission-Based Partners</p>
                    </div>
                </div>
                <button
                    onClick={() => handleOpenForm()}
                    className="px-8 py-4 bg-blue-500 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-xs hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/20 flex items-center gap-2"
                >
                    <UserPlus className="w-4 h-4" />
                    Add Agent
                </button>
            </div>

            {/* Search */}
            <div className="mb-8 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by name or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full md:w-96 pl-12 pr-4 py-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 focus:ring-2 focus:ring-blue-500/20 outline-none font-medium transition-all shadow-sm"
                />
            </div>

            {/* Agents Table */}
            {loading ? (
                <div className="min-h-[40vh] flex flex-col items-center justify-center">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                    <p className="font-bold text-gray-400 animate-pulse">Loading agents...</p>
                </div>
            ) : filteredAgents.length > 0 ? (
                <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[800px]">
                            <thead>
                                <tr className="border-b border-gray-100 dark:border-gray-800 py-4">
                                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Agent Identity</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Location</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 text-center">Commission</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 text-center">Wallet Balance</th>
                                    <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence>
                                    {paginatedAgents.map((agent) => (
                                        <motion.tr
                                            key={agent.id}
                                            layout
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group last:border-none"
                                        >
                                            <td className="p-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center shrink-0 font-black text-lg overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm">
                                                        {agent.photo_url ? (
                                                            <img src={agent.photo_url} alt={agent.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            agent.name.charAt(0).toUpperCase()
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-sm text-gray-900 dark:text-white mb-0.5">{agent.name}</p>
                                                        <p className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                                            <Phone className="w-3 h-3" />
                                                            {agent.phone}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 max-w-[200px]">
                                                    <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                                                    <span className="truncate">{agent.address || 'No address provided'}</span>
                                                </div>
                                            </td>
                                            <td className="p-6 text-center">
                                                <span className="inline-flex items-center px-3 py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg text-xs font-black uppercase tracking-widest shadow-sm">
                                                    {agent.commission_percentage}%
                                                </span>
                                            </td>
                                            <td className="p-6 text-center">
                                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-xl font-black text-sm shadow-sm border border-orange-100/50 dark:border-orange-900/30">
                                                    <Wallet className="w-4 h-4" />
                                                    {formatCurrency(agent.wallet_balance)}
                                                </div>
                                            </td>
                                            <td className="p-6 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                                                    <button
                                                        onClick={() => handleOpenForm(agent)}
                                                        className="p-2.5 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:bg-blue-500 hover:text-white rounded-xl transition-all shadow-sm"
                                                        title="Edit Agent"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteConfirm(agent)}
                                                        className="p-2.5 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm"
                                                        title="Delete Agent"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="min-h-[40vh] bg-white dark:bg-gray-900 rounded-[3rem] border-2 border-dashed border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center text-center p-12">
                    <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                        <Users className="w-10 h-10 text-gray-300" />
                    </div>
                    <h2 className="text-2xl font-black mb-2">No agents found</h2>
                    <p className="text-gray-500 font-medium max-w-sm mx-auto mb-8">
                        Add your first agent to start tracking commissions.
                    </p>
                    <button
                        onClick={() => handleOpenForm()}
                        className="px-8 py-4 bg-blue-500 text-white rounded-2xl font-black uppercase tracking-widest text-sm"
                    >
                        Add First Agent
                    </button>
                </div>
            )}

            {/* Pagination */}
            {filteredAgents.length > 0 && (
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-8">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                        <span>Show</span>
                        <select
                            value={itemsPerPage}
                            onChange={(e) => setItemsPerPage(Number(e.target.value))}
                            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value={10}>10</option>
                            <option value={15}>15</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                        <span>per page</span>
                    </div>

                    <div className="flex items-center gap-2 bg-white dark:bg-gray-900 p-1 rounded-xl border border-gray-200 dark:border-gray-800">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <span className="px-4 font-bold text-sm">
                            Page {currentPage} of {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5 rotate-180" />
                        </button>
                    </div>
                </div>
            )}

            {/* Form Modal */}
            <AnimatePresence>
                {showFormModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowFormModal(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden"
                        >
                            <div className="bg-blue-500 p-8 text-white relative">
                                <button
                                    onClick={() => setShowFormModal(false)}
                                    className="absolute right-6 top-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                <div className="flex items-center gap-4 mb-2">
                                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                                        <UserPlus className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black">{editingAgent ? 'Edit Agent' : 'Add New Agent'}</h2>
                                        <p className="text-xs font-bold text-white/80 uppercase">Commission-Based Partner</p>
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Full Name *</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-blue-500/10"
                                        placeholder="Agent name"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-6 bg-gray-50 dark:bg-gray-800/50 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-blue-500 ml-2">Commission (%) *</label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={formData.commission_percentage}
                                                onChange={e => setFormData({ ...formData, commission_percentage: e.target.value })}
                                                className="w-full px-5 py-4 bg-white dark:bg-gray-900 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-blue-500/10"
                                                placeholder="20.00"
                                                required
                                            />
                                            <Percent className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-orange-500 ml-2">Wallet Balance (₹)</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={formData.wallet_balance}
                                                onChange={e => setFormData({ ...formData, wallet_balance: e.target.value })}
                                                className="w-full px-5 py-4 bg-white dark:bg-gray-900 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-blue-500/10"
                                                placeholder="0.00"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, wallet_balance: '0' })}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 bg-gray-100 dark:bg-gray-800 hover:bg-orange-500 hover:text-white rounded-lg text-[8px] font-black uppercase transition-all"
                                            >
                                                Reset
                                            </button>
                                        </div>
                                        <p className="text-[8px] text-gray-400 font-bold uppercase tracking-tighter px-2">Manual correction</p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Phone Number *</label>
                                    <input
                                        type="tel"
                                        maxLength={10}
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-blue-500/10"
                                        placeholder="10 digit mobile"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Address</label>
                                    <textarea
                                        value={formData.address}
                                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                                        rows={2}
                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-blue-500/10 resize-none"
                                        placeholder="Optional address"
                                    />
                                </div>


                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Agent Photo</label>
                                    <div className="flex flex-col gap-4">
                                        {formData.photo_url && (
                                            <div className="relative w-32 h-32 mx-auto">
                                                <img
                                                    src={formData.photo_url}
                                                    alt="Agent photo"
                                                    className="w-full h-full rounded-2xl object-cover border-2 border-gray-200 dark:border-gray-700"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, photo_url: '' })}
                                                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                        <label className="cursor-pointer">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handlePhotoUpload}
                                                disabled={uploadingPhoto}
                                                className="hidden"
                                            />
                                            <div className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-blue-500 transition-all text-center">
                                                {uploadingPhoto ? (
                                                    <div className="flex items-center justify-center gap-2 text-blue-500">
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        <span className="text-sm font-bold">Uploading...</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center gap-2 text-gray-500">
                                                        <Plus className="w-6 h-6" />
                                                        <span className="text-sm font-bold">
                                                            {formData.photo_url ? 'Change Photo' : 'Upload Photo'}
                                                        </span>
                                                        <span className="text-xs">Max 5MB, JPG/PNG</span>
                                                    </div>
                                                )}
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20 transition-all disabled:opacity-50"
                                >
                                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                                    {editingAgent ? 'Update Agent' : 'Add Agent'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation */}
            <AnimatePresence>
                {deleteConfirm && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setDeleteConfirm(null)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-gray-900 w-full max-w-md rounded-[2rem] shadow-2xl relative p-8"
                        >
                            <h2 className="text-xl font-black mb-4">Delete Agent?</h2>
                            <p className="text-gray-500 mb-6">
                                Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This action cannot be undone.
                            </p>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setDeleteConfirm(null)}
                                    className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-xl font-bold uppercase text-xs"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleDelete(deleteConfirm)}
                                    className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold uppercase text-xs"
                                >
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

LabAgents.getLayout = function getLayout(page: ReactElement) {
    return <LabLayout fullWidth={true}>{page}</LabLayout>;
};

export default LabAgents;
