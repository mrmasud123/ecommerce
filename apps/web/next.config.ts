import type { NextConfig } from "next";

// Product photos uploaded in the admin panel are served by the API at <API>/uploads/…
const api = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: api.protocol.replace(":", "") as "http" | "https",
        hostname: api.hostname,
        port: api.port,
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
