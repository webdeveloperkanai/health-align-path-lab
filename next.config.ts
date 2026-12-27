import type { NextConfig } from "next";

/** The central API runs in the website project. The browser only talks to this app's own address. */
const API = (process.env.HEALTH_API_URL || (process.env.NODE_ENV === "production" ? "https://healthalign.in" : "http://127.0.0.1:3000")).replace(/\/+$/, "");

const nextConfig: NextConfig = {
    env: { NEXT_PUBLIC_HA_APP: "laboratory" },
    async redirects() {
        return [
            { source: "/requests", destination: "/requests/all", permanent: false },
            { source: "/agents/payouts/request", destination: "/agents/payouts/history", permanent: false }, { source: "/doctors/payouts/:page", destination: "/doctors", permanent: false },
            { source: "/view/:id", destination: "/login", permanent: false },
        ];
    },
    async rewrites() {
        return [{ source: "/api/v1/:path*", destination: `${API}/api/v1/:path*` }];
    },
};

export default nextConfig;
