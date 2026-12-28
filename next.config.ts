import type { NextConfig } from "next";

// สูตรเดียวกับ Aiko K-A15.1 · CSP มีแค่ frame-ancestors — ยังไม่ล็อก script/img
const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // AVIF ก่อน แล้วค่อย WebP สำหรับเบราว์เซอร์ที่เปิด AVIF ไม่ได้
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
