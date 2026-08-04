/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  optimizePackageImports: [
    "lucide-react",
    "recharts",
    "@supabase/supabase-js",
    "framer-motion",
    "react-icons",
    "jspdf",
    "xlsx",
    "zustand"
  ],
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "recharts",
      "@supabase/supabase-js",
      "framer-motion",
      "react-icons",
      "jspdf",
      "xlsx",
      "zustand"
    ]
  },
  allowedDevOrigins: [
    "casino-bobcat-chaos.ngrok-free.dev",
  ],
};

module.exports = nextConfig;