import { ReactNode, useEffect } from 'react';
import Head from 'next/head';
import Navbar from './Navbar';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export default function Layout({
  children,
  title = 'Health Align - Revolutionary Healthcare Platform',
  description = 'Transform your healthcare experience with Health Align. Connect patients, doctors, hospitals, pharmacies, and labs on one unified platform. Our official platform is now live across India.'
}: LayoutProps) {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => { });
    }
  }, []);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes" />
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="shortcut icon" href="/favicon.png" type="image/png" />

        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://healthalign.in" />
        <meta property="og:site_name" content="Health Align" />
        <meta property="og:locale" content="en_IN" />
        <meta property="og:image" content="https://healthalign.in/logo.png" />
        <meta property="og:image:secure_url" content="https://healthalign.in/logo.png" />
        <meta property="og:image:width" content="500" />
        <meta property="og:image:height" content="133" />
        <meta property="og:image:alt" content="Health Align Logo" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content="https://healthalign.in/logo.png" />

        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#00afaf" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Health Align" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="Health Align" />
        <meta name="msapplication-TileColor" content="#00afaf" />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta name="format-detection" content="telephone=no" />

        <link rel="apple-touch-icon" href="/icons/icon-192x192.svg" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.svg" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-192x192.svg" />
        <link rel="apple-touch-icon" sizes="167x167" href="/icons/icon-192x192.svg" />

        <meta name="keywords" content="healthcare, doctors, hospitals, pharmacy, labs, medicine delivery, telemedicine, health records, appointments, India, West Bengal, Raiganj" />
        <meta name="author" content="Health Align" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://healthalign.in" />
      </Head>

      <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </div>
    </>
  );
}
