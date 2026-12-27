import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
    return (
        <Html lang="en">
            <Head>
                <link rel="manifest" href="/manifest.json" />
                {/* "?v=3" makes browsers drop the icon they have stored. */}
                <link rel="icon" href="/favicon.ico?v=3" sizes="any" />
                <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=3" />
                <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=3" />
                <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon-180.png?v=3" />
            </Head>
            <body className="antialiased">
                <Main />
                <NextScript />
            </body>
        </Html>
    )
}
