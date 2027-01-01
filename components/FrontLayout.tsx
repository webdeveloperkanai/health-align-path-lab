import type { ReactNode } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { PublicSite } from '@/components/PublicSite';

const HOME = 'https://lab.healthalign.in';
const SITE = {
    portal: 'Laboratory', signIn: '/login',
    links: [{ href: '/features', label: 'What it does' }, { href: '/price', label: 'Price' }, { href: '/faq', label: 'Questions' }, { href: '/about', label: 'About' }, { href: '/contact', label: 'Contact' }],
    legal: [{ href: '/privacy-policy', label: 'Privacy policy' }, { href: '/terms-of-service', label: 'Terms of service' }, { href: '/data-safety', label: 'Data safety' }, { href: '/cookie-policy', label: 'Cookie policy' }, { href: '/hipaa-compliance', label: 'HIPAA compliance' }, { href: '/dpdp', label: 'DPDP Act, 2023' }],
};

/** Header, footer and search-engine details of every public page. */
export default function FrontLayout({ children, title, description }: { children: ReactNode; title: string; description: string }) {
    const { pathname } = useRouter(), name = `${title} | Health Align Laboratory`, url = `${HOME}${pathname === '/' ? '' : pathname}`;
    return (
        <>
            <Head>
                <title>{name}</title>
                <meta name="description" content={description} />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="canonical" href={url} />
                <meta property="og:type" content="website" />
                <meta property="og:site_name" content="Health Align Laboratory" />
                <meta property="og:title" content={name} />
                <meta property="og:description" content={description} />
                <meta property="og:url" content={url} />
                <meta property="og:image" content={`${HOME}/logo.png`} />
                <meta name="twitter:card" content="summary" />
            </Head>
            <PublicSite {...SITE} path={pathname}>{children}</PublicSite>
        </>
    );
}
