import { signOut } from '@/lib/haClient';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X,
  Stethoscope, Building2, Truck, FlaskConical, Pill, Users,
  ChevronDown, ChevronRight, TrendingUp, Newspaper, LogOut, Settings, LayoutDashboard, User
} from 'lucide-react';

const nav_links = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Features', href: '/features' },
  {
    name: 'Solutions',
    href: '#',
    submenu: [
      { name: 'For Patients', href: '/patients', icon: Users },
      { name: 'For Doctors', href: '/doctors', icon: Stethoscope },
      { name: 'For Hospitals', href: '/hospitals', icon: Building2 },
      { name: 'For Pharmacy', href: '/pharmacy', icon: Pill },
      { name: 'For Labs', href: '/labs', icon: FlaskConical },
      { name: 'Delivery Partners', href: '/delivery', icon: Truck },
    ]
  },
  {
    name: 'Register',
    href: '/register',
    submenu: [
      { name: 'As Patient', href: '/register/patient', icon: Users },
      { name: 'As Doctor', href: '/register/doctor', icon: Stethoscope },
      { name: 'As Hospital', href: '/register/hospital', icon: Building2 },
      { name: 'As Pharmacy', href: '/register/pharmacy', icon: Pill },
      { name: 'As Laboratory', href: '/register/lab', icon: FlaskConical },
      { name: 'As Delivery Partner', href: '/register/delivery', icon: Truck },
    ]
  },
  { name: 'Investors', href: '/investors' },
  { name: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [is_scrolled, set_is_scrolled] = useState(false);
  const [active_submenu, set_active_submenu] = useState<string | null>(null);
  const [mobile_submenu_open, set_mobile_submenu_open] = useState<string | null>(null);
  const [user_data, set_user_data] = useState<any>(null);
  const [user_role, set_user_role] = useState<string | null>(null);
  const [profile_dropdown_open, set_profile_dropdown_open] = useState(false);

  useEffect(() => {
    const handle_scroll = () => {
      set_is_scrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handle_scroll);
    return () => window.removeEventListener('scroll', handle_scroll);
  }, []);

  useEffect(() => {
    // Check for logged-in user from different user types
    const check_user_login = () => {
      const patient = localStorage.getItem('patient_user');
      const doctor = localStorage.getItem('doctor_user');
      const pharmacy = localStorage.getItem('pharmacy_user');
      const hospital = localStorage.getItem('hospital_user');
      const lab = localStorage.getItem('lab_user');
      const delivery = localStorage.getItem('delivery_user');

      if (patient) {
        set_user_data(JSON.parse(patient));
        set_user_role('Patient');
      } else if (doctor) {
        set_user_data(JSON.parse(doctor));
        set_user_role('Doctor');
      } else if (pharmacy) {
        set_user_data(JSON.parse(pharmacy));
        set_user_role('Pharmacy');
      } else if (hospital) {
        set_user_data(JSON.parse(hospital));
        set_user_role('Hospital');
      } else if (lab) {
        set_user_data(JSON.parse(lab));
        set_user_role('Lab');
      } else if (delivery) {
        set_user_data(JSON.parse(delivery));
        set_user_role('Delivery Partner');
      }
    };

    check_user_login();
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const close_mobile_menu = () => {
    setIsOpen(false);
    set_mobile_submenu_open(null);
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed w-full z-50 transition-all duration-300 print:hidden ${is_scrolled
          ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-lg'
          : 'bg-transparent'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link href="/" onClick={close_mobile_menu}>
              <motion.div
                className="flex items-center space-x-2 cursor-pointer"
                whileHover={{ scale: 1.05 }}
              >
                <Image
                  src="/logo.png"
                  alt="Health Align Logo"
                  width={150}
                  height={50}
                  className="w-auto h-12 object-contain"
                />
              </motion.div>
            </Link>

            <div className="hidden lg:flex items-center space-x-6">
              {nav_links.map((link) => (
                <div
                  key={link.name}
                  className="relative"
                  onMouseEnter={() => link.submenu && set_active_submenu(link.name)}
                  onMouseLeave={() => set_active_submenu(null)}
                >
                  <Link href={link.href}>
                    <motion.span
                      className="text-gray-700 dark:text-gray-200 hover:text-primary-500 dark:hover:text-primary-400 font-medium cursor-pointer flex items-center"
                      whileHover={{ y: -2 }}
                    >
                      {link.name}
                      {link.submenu && (
                        <ChevronDown className="w-4 h-4 ml-1" />
                      )}
                    </motion.span>
                  </Link>

                  <AnimatePresence>
                    {link.submenu && active_submenu === link.name && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden"
                      >
                        {link.submenu.map((item, idx) => (
                          <Link href={item.href} key={idx}>
                            <motion.div
                              className="flex items-center space-x-3 px-4 py-3 hover:bg-primary-50 dark:hover:bg-gray-700 cursor-pointer"
                              whileHover={{ x: 5 }}
                            >
                              <item.icon className="w-5 h-5 text-primary-500" />
                              <span className="text-gray-700 dark:text-gray-200">{item.name}</span>
                            </motion.div>
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            <div className="hidden lg:flex items-center space-x-4">
              {user_data && user_role ? (
                <div
                  className="relative"
                  onMouseEnter={() => set_profile_dropdown_open(true)}
                  onMouseLeave={() => set_profile_dropdown_open(false)}
                >
                  <div className="flex items-center space-x-3 cursor-pointer">
                    <div className="text-right">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        Logged in as {user_role}
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        {user_data.name || user_data.full_name || 'User'}
                      </div>
                    </div>
                    <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center text-white font-bold">
                      {(user_data.name || user_data.full_name || 'U').charAt(0).toUpperCase()}
                    </div>
                  </div>

                  <AnimatePresence>
                    {profile_dropdown_open && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50"
                      >
                        <Link href={`/${user_role.toLowerCase()}/dashboard`}>
                          <motion.div
                            className="flex items-center space-x-3 px-4 py-3 hover:bg-primary-50 dark:hover:bg-gray-700 cursor-pointer"
                            whileHover={{ x: 5 }}
                          >
                            <LayoutDashboard className="w-5 h-5 text-primary-500" />
                            <span className="text-gray-700 dark:text-gray-200">Dashboard</span>
                          </motion.div>
                        </Link>
                        <Link href={`/${user_role.toLowerCase()}/profile`}>
                          <motion.div
                            className="flex items-center space-x-3 px-4 py-3 hover:bg-primary-50 dark:hover:bg-gray-700 cursor-pointer"
                            whileHover={{ x: 5 }}
                          >
                            <User className="w-5 h-5 text-primary-500" />
                            <span className="text-gray-700 dark:text-gray-200">Profile</span>
                          </motion.div>
                        </Link>
                        <Link href={`/${user_role.toLowerCase()}/settings`}>
                          <motion.div
                            className="flex items-center space-x-3 px-4 py-3 hover:bg-primary-50 dark:hover:bg-gray-700 cursor-pointer"
                            whileHover={{ x: 5 }}
                          >
                            <Settings className="w-5 h-5 text-primary-500" />
                            <span className="text-gray-700 dark:text-gray-200">Settings</span>
                          </motion.div>
                        </Link>
                        <div className="border-t border-gray-100 dark:border-gray-700">
                          <motion.div
                            onClick={async () => {
                              await signOut();
                              localStorage.removeItem('patient_user');
                              localStorage.removeItem('doctor_user');
                              localStorage.removeItem('pharmacy_user');
                              localStorage.removeItem('hospital_user');
                              localStorage.removeItem('lab_user');
                              localStorage.removeItem('delivery_user');
                              window.location.href = '/';
                            }}
                            className="flex items-center space-x-3 px-4 py-3 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
                            whileHover={{ x: 5 }}
                          >
                            <LogOut className="w-5 h-5 text-red-500" />
                            <span className="text-red-600 dark:text-red-400 font-medium">Logout</span>
                          </motion.div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link href="/login">
                  <motion.button
                    className="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-full shadow-lg shadow-primary-500/30"
                    whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(0, 175, 175, 0.4)' }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Login
                  </motion.button>
                </Link>
              )}
            </div>

            <div className="lg:hidden flex items-center space-x-4">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-gray-700 dark:text-gray-200"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close_mobile_menu}
              className="lg:hidden fixed inset-0 bg-black/50 z-40"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="lg:hidden fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white dark:bg-gray-900 z-50 shadow-2xl overflow-y-auto"
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                <Link href="/" onClick={close_mobile_menu}>
                  <div className="flex items-center space-x-2">
                    <Image
                      src="/logo.png"
                      alt="Health Align Logo"
                      width={140}
                      height={45}
                      className="w-auto h-10 object-contain"
                    />
                  </div>
                </Link>
                <button
                  onClick={close_mobile_menu}
                  className="p-2 text-gray-700 dark:text-gray-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-4 space-y-2">
                {nav_links.map((link) => (
                  <div key={link.name}>
                    {link.submenu ? (
                      <>
                        <button
                          onClick={() => set_mobile_submenu_open(mobile_submenu_open === link.name ? null : link.name)}
                          className="w-full flex items-center justify-between px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg font-medium"
                        >
                          <span>{link.name}</span>
                          <ChevronDown className={`w-5 h-5 transition-transform ${mobile_submenu_open === link.name ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                          {mobile_submenu_open === link.name && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="ml-4 py-2 space-y-1">
                                {link.submenu.map((item, idx) => (
                                  <Link href={item.href} key={idx} onClick={close_mobile_menu}>
                                    <div className="flex items-center space-x-3 px-4 py-3 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                                      <item.icon className="w-5 h-5 text-primary-500" />
                                      <span>{item.name}</span>
                                    </div>
                                  </Link>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Link href={link.href} onClick={close_mobile_menu}>
                        <div className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg font-medium">
                          {link.name}
                        </div>
                      </Link>
                    )}
                  </div>
                ))}

                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                  <Link href="/press" onClick={close_mobile_menu}>
                    <div className="flex items-center space-x-3 px-4 py-3 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                      <Newspaper className="w-5 h-5 text-primary-500" />
                      <span>Press & Media</span>
                    </div>
                  </Link>
                </div>

                <div className="pt-4">
                  {user_data && user_role ? (
                    <div className="space-y-2">
                      <div className="px-4 py-4 bg-gradient-to-r from-primary-500/10 to-accent-500/10 rounded-xl border border-primary-500/20">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            {(user_data.name || user_data.full_name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-semibold text-gray-900 dark:text-white">
                              Logged in as {user_role}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {user_data.name || user_data.full_name || 'User'}
                            </div>
                          </div>
                        </div>
                      </div>

                      <Link href={`/${user_role.toLowerCase()}/dashboard`} onClick={close_mobile_menu}>
                        <div className="flex items-center space-x-3 px-4 py-3 bg-white dark:bg-gray-800 rounded-lg hover:bg-primary-50 dark:hover:bg-gray-700">
                          <LayoutDashboard className="w-5 h-5 text-primary-500" />
                          <span className="text-gray-700 dark:text-gray-200 font-medium">Dashboard</span>
                        </div>
                      </Link>

                      <Link href={`/${user_role.toLowerCase()}/profile`} onClick={close_mobile_menu}>
                        <div className="flex items-center space-x-3 px-4 py-3 bg-white dark:bg-gray-800 rounded-lg hover:bg-primary-50 dark:hover:bg-gray-700">
                          <User className="w-5 h-5 text-primary-500" />
                          <span className="text-gray-700 dark:text-gray-200 font-medium">Profile</span>
                        </div>
                      </Link>

                      <Link href={`/${user_role.toLowerCase()}/settings`} onClick={close_mobile_menu}>
                        <div className="flex items-center space-x-3 px-4 py-3 bg-white dark:bg-gray-800 rounded-lg hover:bg-primary-50 dark:hover:bg-gray-700">
                          <Settings className="w-5 h-5 text-primary-500" />
                          <span className="text-gray-700 dark:text-gray-200 font-medium">Settings</span>
                        </div>
                      </Link>

                      <div
                        onClick={async () => {
                              await signOut();
                          localStorage.removeItem('patient_user');
                          localStorage.removeItem('doctor_user');
                          localStorage.removeItem('pharmacy_user');
                          localStorage.removeItem('hospital_user');
                          localStorage.removeItem('lab_user');
                          localStorage.removeItem('delivery_user');
                          window.location.href = '/';
                        }}
                        className="flex items-center space-x-3 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 cursor-pointer"
                      >
                        <LogOut className="w-5 h-5 text-red-500" />
                        <span className="text-red-600 dark:text-red-400 font-semibold">Logout</span>
                      </div>
                    </div>
                  ) : (
                    <Link href="/login" onClick={close_mobile_menu}>
                      <motion.div
                        whileTap={{ scale: 0.98 }}
                        className="block px-4 py-4 bg-gradient-to-r from-primary-500 to-accent-500 text-white text-center font-semibold rounded-xl shadow-lg"
                      >
                        Login
                      </motion.div>
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
