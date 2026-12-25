import { signOut } from '@/lib/haClient';
import React, { useState, useEffect, ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, FlaskConical, ClipboardList, Users,
    LogOut, Menu, X, Bell, ChevronRight, ChevronDown, Clock, Package, Activity, CheckCircle,
    Settings, DollarSign, Wallet, Stethoscope, Send, History
} from 'lucide-react';

interface LabLayoutProps {
    children: ReactNode;
    fullWidth?: boolean;
}

interface NavItem {
    name: string;
    href?: string;
    icon: any;
    subItems?: NavItem[];
}

export default function LabLayout({ children, fullWidth = false }: LabLayoutProps) {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSidebarHidden, setIsSidebarHidden] = useState(false);
    const [expandedItems, setExpandedItems] = useState<string[]>([]);

    useEffect(() => {
        const storedUser = localStorage.getItem('lab_user');
        if (!storedUser) {
            router.push('');
            return;
        }
        try {
            setUser(JSON.parse(storedUser));
        } catch (e) {
            router.push('');
        }

        // Check for saved sidebar state
        const savedSidebarState = localStorage.getItem('lab_sidebar_hidden');
        if (savedSidebarState === 'true') {
            setIsSidebarHidden(true);
        }
    }, []);

    const toggleSidebar = () => {
        const newState = !isSidebarHidden;
        setIsSidebarHidden(newState);
        localStorage.setItem('lab_sidebar_hidden', newState.toString());
    };

    const toggleExpand = (name: string) => {
        setExpandedItems(prev =>
            prev.includes(name)
                ? prev.filter(i => i !== name)
                : [...prev, name]
        );
    };

    const handleLogout = () => {
        localStorage.removeItem('lab_user');
        signOut().finally(() => { window.location.href = '/'; });
    };

    const navItems: NavItem[] = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Patients', href: '/patients', icon: Users },
        {
            name: 'Test Requests',
            icon: ClipboardList,
            subItems: [
                { name: 'Pending Samples', href: '/requests/pending', icon: Clock },
                { name: 'Samples Collected', href: '/requests/collected', icon: Package },
                { name: 'In Processing', href: '/requests/processing', icon: Activity },
                { name: 'Completed Reports', href: '/requests/completed', icon: CheckCircle },
                { name: 'All Requests', href: '/requests/all', icon: ClipboardList },
            ]
        },
        {
            name: 'Transactions',
            icon: DollarSign,
            subItems: [
                { name: 'All Transactions', href: '/revenue', icon: DollarSign },
                {
                    name: 'Agent Payout',
                    icon: Wallet,
                    subItems: [
                        { name: 'Request Payout', href: '/agents/payouts/request', icon: Send },
                        { name: 'Payout History', href: '/agents/payouts/history', icon: History },
                    ]
                },
                {
                    name: 'Doctor Payout',
                    icon: Stethoscope,
                    subItems: [
                        { name: 'Request Payout', href: '/doctors/payouts/request', icon: Send },
                        { name: 'Payout History', href: '/doctors/payouts/history', icon: History },
                    ]
                },
            ]
        },
        { name: 'Agents', href: '/agents', icon: Users },
        { name: 'Test Catalog', href: '/tests', icon: FlaskConical },
        { name: 'Staff', href: '/staff', icon: Users },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    const getActiveItemName = (items: NavItem[]): string => {
        for (const item of items) {
            if (item.href === router.pathname) return item.name;
            if (item.subItems) {
                const subName = getActiveItemName(item.subItems);
                if (subName !== 'Dashboard') return subName;
            }
        }
        return 'Dashboard';
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 font-sans text-gray-900 dark:text-white flex overflow-x-hidden">

            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {(isSidebarOpen || (isSidebarHidden && isSidebarOpen)) && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsSidebarOpen(false)}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{
                    x: isSidebarHidden ? -288 : 0,
                    width: isSidebarHidden ? 0 : 288,
                }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className={`fixed lg:static inset-y-0 left-0 z-50 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col overflow-hidden ${isSidebarOpen ? 'translate-x-0 !w-72 shadow-2xl overflow-y-auto' : '-translate-x-full lg:translate-x-0'
                    } ${isSidebarHidden && !isSidebarOpen ? 'pointer-events-none' : ''}`}
            >
                <div className="p-6 flex items-center justify-between min-w-[288px]">
                    <div className="flex items-center gap-3">
                        <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-xl">
                            <FlaskConical className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                        <span className="font-black text-xl tracking-tight">Lab<span className="text-orange-500">Portal</span></span>
                    </div>
                    <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                        <X className="w-5 h-5" />
                    </button>
                    {/* Desktop Close Button */}
                    <button onClick={toggleSidebar} className="hidden lg:flex p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 hover:text-gray-900">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto min-w-[288px]">
                    {navItems.map((item) => (
                        <div key={item.name} className="space-y-1">
                            {item.subItems ? (
                                <button
                                    onClick={() => toggleExpand(item.name)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${expandedItems.includes(item.name)
                                        ? 'text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800/50'
                                        : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span>{item.name}</span>
                                    {expandedItems.includes(item.name) ? (
                                        <ChevronDown className="w-4 h-4 ml-auto" />
                                    ) : (
                                        <ChevronRight className="w-4 h-4 ml-auto" />
                                    )}
                                </button>
                            ) : (
                                <Link href={item.href || '#'} onClick={() => setIsSidebarOpen(false)}>
                                    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${router.pathname === item.href
                                        ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                        : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                                        }`}>
                                        <item.icon className="w-5 h-5" />
                                        <span>{item.name}</span>
                                    </div>
                                </Link>
                            )}

                            {/* Sub Items (Level 2) */}
                            <AnimatePresence>
                                {item.subItems && expandedItems.includes(item.name) && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden pl-4 space-y-1"
                                    >
                                        {item.subItems.map((subItem) => (
                                            <div key={subItem.name} className="space-y-1">
                                                {subItem.subItems ? (
                                                    <button
                                                        onClick={() => toggleExpand(subItem.name)}
                                                        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all font-bold text-xs ${expandedItems.includes(subItem.name)
                                                            ? 'text-gray-900 dark:text-white'
                                                            : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                                                            }`}
                                                    >
                                                        <subItem.icon className="w-4 h-4" />
                                                        <span>{subItem.name}</span>
                                                        {expandedItems.includes(subItem.name) ? (
                                                            <ChevronDown className="w-3 h-3 ml-auto" />
                                                        ) : (
                                                            <ChevronRight className="w-3 h-3 ml-auto" />
                                                        )}
                                                    </button>
                                                ) : (
                                                    <Link href={subItem.href || '#'} onClick={() => setIsSidebarOpen(false)}>
                                                        <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all font-bold text-xs ${router.pathname === subItem.href
                                                            ? 'text-orange-500 bg-orange-50 dark:bg-orange-900/10'
                                                            : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                                                            }`}>
                                                            <subItem.icon className="w-4 h-4" />
                                                            <span>{subItem.name}</span>
                                                        </div>
                                                    </Link>
                                                )}

                                                {/* Sub Items (Level 3) */}
                                                <AnimatePresence>
                                                    {subItem.subItems && expandedItems.includes(subItem.name) && (
                                                        <motion.div
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: 'auto', opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            className="overflow-hidden pl-8 space-y-1"
                                                        >
                                                            {subItem.subItems.map((ssItem) => (
                                                                <Link key={ssItem.name} href={ssItem.href || '#'} onClick={() => setIsSidebarOpen(false)}>
                                                                    <div className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all font-bold text-[10px] ${router.pathname === ssItem.href
                                                                        ? 'text-orange-600 dark:text-orange-400'
                                                                        : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                                                                        }`}>
                                                                        <ssItem.icon className="w-3 h-3" />
                                                                        <span>{ssItem.name}</span>
                                                                    </div>
                                                                </Link>
                                                            ))}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-gray-100 dark:border-gray-800 min-w-[288px]">
                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-4 mb-4 flex items-center gap-3">
                        <div className="h-10 w-10 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center font-bold text-orange-600 dark:text-orange-400">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 truncate capitalize">{user?.role || 'Admin'}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-500 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-xl font-bold text-sm transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Topbar */}
                <header className="app-header print:hidden sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800 h-16 px-4 md:px-8 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                if (window.innerWidth < 1024) setIsSidebarOpen(true);
                                else toggleSidebar();
                            }}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg group transition-colors"
                        >
                            <Menu className="w-5 h-5 text-gray-500 group-hover:text-orange-600 dark:text-gray-400 dark:group-hover:text-orange-400" />
                        </button>

                        <div className="flex items-center gap-3">
                            {isSidebarHidden && (
                                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4 lg:hidden">
                                    <FlaskConical className="w-6 h-6 text-orange-600" />
                                    <span className="font-black text-xl tracking-tight">Lab<span className="text-orange-500">Portal</span></span>
                                </div>
                            )}
                            <h1 className="text-lg font-bold hidden md:block">
                                {getActiveItemName(navItems)}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors relative">
                            <Bell className="w-5 h-5 text-gray-500" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-900"></span>
                        </button>
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <div className={fullWidth ? "w-full" : "max-w-7xl mx-auto"}>
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
