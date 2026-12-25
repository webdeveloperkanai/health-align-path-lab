import '../styles/globals.css';
import 'react-toastify/dist/ReactToastify.css';
import type { NextPage } from 'next';
import type { AppProps } from 'next/app';
import type { ReactElement, ReactNode } from 'react';
import { ToastContainer } from 'react-toastify';

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & { getLayout?: (page: ReactElement) => ReactNode };

export default function App({ Component, pageProps }: AppProps & { Component: NextPageWithLayout }) {
    const getLayout = Component.getLayout ?? ((page) => page);
    return <>{getLayout(<Component {...pageProps} />)}<ToastContainer position="top-right" autoClose={3000} /></>;
}
