import type { NextConfig } from "next";

/** The central API runs in the website project. The browser only talks to this app's own address. */
const API = (process.env.HEALTH_API_URL || "http://127.0.0.1:3000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
    env: { NEXT_PUBLIC_HA_APP: "laboratory" },
    async rewrites() {
        return [{ source: "/api/v1/:path*", destination: `${API}/api/v1/:path*` }];
    },
};

export default nextConfig;
