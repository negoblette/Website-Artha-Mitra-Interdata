/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV !== 'production';
const isProduction = process.env.NODE_ENV === 'production';

const publicCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://arthamitra.co.id https://www.arthamitra.co.id",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self' https://www.google.com https://maps.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "manifest-src 'self'",
].join('; ');

const adminCsp = publicCsp.replace("frame-ancestors 'self'", "frame-ancestors 'none'");

// HSTS header - only active in production (HTTPS required)
const hstsHeader = (isProduction && process.env.FORCE_HTTPS === 'true') ? [{
  key: 'Strict-Transport-Security',
  value: 'max-age=63072000; includeSubDomains; preload',
}] : [];

// File upload hanya gambar: bila dibuka langsung di browser, tidak boleh menjalankan script apa pun.
const uploadsCsp = "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox";

// Fitur browser yang tidak dipakai situs ini dimatikan untuk halaman & iframe di dalamnya.
const permissionsPolicy = 'camera=(), microphone=(), geolocation=(), payment=(), usb=()';

const nextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  images: {
    // CPU server hosting tidak didukung sharp (butuh x86-64-v2), jadi /_next/image hanya mengembalikan
    // file asli sambil mencatat error. Gambar disajikan langsung tanpa optimizer: tanpa error, tanpa
    // beban CPU, dan endpoint /_next/image (pernah punya celah RCE) tidak lagi dipakai.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'arthamitra.co.id',
      },
    ],
  },


async headers() {
  // Urutan penting: bila beberapa aturan cocok dan memakai header yang sama, aturan TERAKHIR yang menang.
  // Aturan umum '/:path*' ditaruh paling atas supaya aturan khusus (/api, /admin) di bawahnya tetap berlaku.
  return [
    {
      source: '/:path*',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: publicCsp,
        },
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff',
        },
        {
          // Cadangan anti-clickjacking bila CSP frame-ancestors ditimpa server/hosting.
          key: 'X-Frame-Options',
          value: 'SAMEORIGIN',
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block',
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin',
        },
        {
          key: 'Permissions-Policy',
          value: permissionsPolicy,
        },
        ...hstsHeader,
      ],
    },
    {
      source: '/api/:path*', //penerapan poin 13
      headers: [
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff',
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY',
        },
        {
          key: 'Cache-Control',
          value: 'no-store, no-cache, must-revalidate',
        },
      ],
    },
    {
      source: '/api/uploads/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
        {
          key: 'Content-Security-Policy',
          value: uploadsCsp,
        },
      ],
    },
    {
      source: '/uploads/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
        {
          key: 'Content-Security-Policy',
          value: uploadsCsp,
        },
      ],
    },
    {
      source: '/admin/:path*',
      headers: [
        {
          key: 'X-Frame-Options',
          value: 'DENY',
        },
        {
          key: 'Content-Security-Policy',
          value: adminCsp,
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block',
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin',
        },
        {
          key: 'Cache-Control',                        //point no 3
          value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
        ...hstsHeader,
      ],
    },
    {
      source: '/api/auth/:path*',
      headers: [
        {
          key: 'X-Frame-Options',
          value: 'DENY',
        },
        {
          key: 'Content-Security-Policy',
          value: adminCsp,
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block',
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin',
        },
        {
          key: 'Cache-Control',
          value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
        ...hstsHeader,
      ],
    },
    {
      source: '/api/content/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      ],
    },
    {
      source: '/api/upload/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      ],
    },
    {
      source: '/api/backups/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      ],
    },
  ];
},
};
export default nextConfig;
