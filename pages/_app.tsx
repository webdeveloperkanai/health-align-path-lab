import { useEffect } from 'react'
import { useRouter } from 'next/router'
import type { AppProps } from 'next/app'
import '../styles/globals.css'
import 'react-toastify/dist/ReactToastify.css';
import type { NextPage } from 'next'
import type { ReactElement, ReactNode } from 'react'
import { ThemeProvider } from '@/components/ThemeProvider'
import { LocationProvider } from '@/lib/LocationContext'
import { ToastContainer } from 'react-toastify';
import { FontSizeProvider } from '@/components/FontSizeContext'

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
  getLayout?: (page: ReactElement) => ReactNode
}

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout
}

function MyApp({ Component, pageProps }: AppPropsWithLayout) {
  const router = useRouter()

  // Use the layout defined at the page level, if available
  const getLayout = Component.getLayout ?? ((page) => page)

  return (
    <ThemeProvider>
      <FontSizeProvider>
        <LocationProvider>
          {getLayout(<Component {...pageProps} />)}
          <ToastContainer position="top-right" autoClose={3000} />
        </LocationProvider>
      </FontSizeProvider>
    </ThemeProvider>
  )
}

export default MyApp
