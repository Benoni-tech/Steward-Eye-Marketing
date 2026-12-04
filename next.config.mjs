/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // firebase-admin and bcryptjs run on the server only
  serverExternalPackages: ['firebase-admin'],
  async headers() {
    // The Content-Security-Policy (with a fresh nonce on every request) is set in middleware.ts.
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }] },
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ];
  },
  async redirects() {
    return [
      // the booking page moved so book.stewardeye.com can be Steward Book; old links still land on it
      { source: '/book', destination: '/book-a-call', permanent: true },
      { source: '/services/web', destination: '/services/website-design', permanent: true },
      { source: '/services/social', destination: '/services/social-media', permanent: true },
      { source: '/tools/invoice-generator', destination: '/tools/invoice', permanent: true },
      { source: '/tools/receipt-generator', destination: '/tools/receipt', permanent: true },
      { source: '/tools/qr', destination: '/tools/whatsapp-qr', permanent: true },
      // SMS and email is paused as a service; not permanent, so it can come back
      { source: '/services/sms-email', destination: '/services', permanent: false },
    ];
  },
};

export default nextConfig;
