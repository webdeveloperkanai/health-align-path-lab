import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Heart, Mail, Phone, MapPin,
  Facebook, Twitter, Instagram, Linkedin, Youtube,
  Apple, PlayCircle
} from 'lucide-react';

const footer_links = {
  solutions: [
    { name: 'For Patients', href: '/patients' },
    { name: 'For Doctors', href: '/doctors' },
    { name: 'For Hospitals', href: '/hospitals' },
    { name: 'For Pharmacy', href: '/pharmacy' },
    { name: 'For Labs', href: '/labs' },
    { name: 'Delivery Partners', href: '/delivery' },
  ],
  company: [
    { name: 'About Us', href: '/about' },
    { name: 'Features', href: '/features' },
    { name: 'Contact', href: '/contact' },
    { name: 'Investors', href: '/investors' },
    { name: 'Press', href: '/press' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Refund Policy', href: '/refund' },
    { name: 'Data Safety', href: '/data-safety' },
    { name: 'Cookie Policy', href: '/cookies' },
    { name: 'HIPAA Compliance', href: '/hipaa' },
  ],
  register: [
    { name: 'Register as Patient', href: '/register/patient' },
    { name: 'Register as Doctor', href: '/register/doctor' },
    { name: 'Register as Hospital', href: '/register/hospital' },
    { name: 'Register as Pharmacy', href: '/register/pharmacy' },
    { name: 'Register as Laboratory', href: '/register/lab' },
    { name: 'Register as Partner', href: '/register/delivery' },
  ],
};

const social_links = [
  { icon: Facebook, href: '#' },
  { icon: Twitter, href: '#' },
  { icon: Instagram, href: '#' },
  { icon: Linkedin, href: '#' },
  { icon: Youtube, href: '#' },
];

export default function Footer() {
  return (
    <footer className="relative bg-gray-50 dark:bg-gray-900 pt-20 pb-10 overflow-hidden print:hidden">
      <div className="absolute inset-0 bg-mesh opacity-50" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          <div className="lg:col-span-2">
            <Link href="/">
              <motion.div
                className="flex items-center space-x-2 cursor-pointer mb-6"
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

            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
              Revolutionizing healthcare with a unified platform connecting patients, doctors,
              hospitals, pharmacies, labs, and delivery partners.
            </p>

            <div className="space-y-3 mb-6">
              <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                <Mail className="w-5 h-5 text-primary-500" />
                <span>support@healthalign.in</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                <Phone className="w-5 h-5 text-primary-500" />
                <span>+91 7098656818, +91 8101 979855</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                <MapPin className="w-5 h-5 text-primary-500" />
                <span>N.S. Colony, Raiganj, Uttar Dinajpur, West Bengal, India - 733134</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {social_links.map((social, idx) => (
                <motion.a
                  key={idx}
                  href={social.href}
                  className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full text-black dark:text-white hover:bg-primary-100 dark:hover:bg-primary-900 hover:text-primary-500"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <social.icon className="w-5 h-5 text-black dark:text-white" />
                </motion.a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Solutions</h4>
            <ul className="space-y-3">
              {footer_links.solutions.map((link) => (
                <li key={link.name}>
                  <Link href={link.href}>
                    <span className="text-gray-600 dark:text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 cursor-pointer transition-colors">
                      {link.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Company</h4>
            <ul className="space-y-3">
              {footer_links.company.map((link) => (
                <li key={link.name}>
                  <Link href={link.href}>
                    <span className="text-gray-600 dark:text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 cursor-pointer transition-colors">
                      {link.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Registration</h4>
            <ul className="space-y-3">
              {footer_links.register.map((link) => (
                <li key={link.name}>
                  <Link href={link.href}>
                    <span className="text-gray-600 dark:text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 cursor-pointer transition-colors">
                      {link.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Legal</h4>
            <ul className="space-y-3">
              {footer_links.legal.map((link) => (
                <li key={link.name}>
                  <Link href={link.href}>
                    <span className="text-gray-600 dark:text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 cursor-pointer transition-colors">
                      {link.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Download App</h4>
            <div className="space-y-2">
              <motion.button
                className="flex items-center space-x-2 px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg w-full"
                whileHover={{ scale: 1.02 }}
              >
                <Apple className="w-5 h-5" />
                <div className="text-left">
                  <div className="text-xs opacity-70">Download on</div>
                  <div className="font-semibold">App Store</div>
                </div>
              </motion.button>
              <motion.button
                className="flex items-center space-x-2 px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg w-full"
                whileHover={{ scale: 1.02 }}
                onClick={() => window.open('https://play.google.com/store/apps/details?id=com.devsecit.healthalign', '_blank')}
              >
                <PlayCircle className="w-5 h-5" />
                <div className="text-left">
                  <div className="text-xs opacity-70">Get it on</div>
                  <div className="font-semibold">Google Play</div>
                </div>
              </motion.button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              &copy; 2025 Health Align. All rights reserved. Experience the future of healthcare today.
            </p>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span className="text-gray-500 dark:text-gray-500 text-sm">
                Made with <Heart className="w-4 h-4 text-red-500 inline" /> for better healthcare
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
