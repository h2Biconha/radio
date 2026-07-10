import type { NextConfig } from "next";

// Diretiva CSP robusta adaptada para o Next.js, carregamento de fontes do Google,
// capas do Spotify, mídias do Vercel Blob e conexões seguras com o Supabase.
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' blob: data: https://*.unsplash.com https://*.supabase.co https://*.supabase.in https://*.vercel-storage.com https://i.scdn.co https://i.spotifycdn.com;
  font-src 'self' https://fonts.gstatic.com;
  connect-src 'self' https://*.supabase.co https://*.supabase.in https://api.spotify.com;
  media-src 'self' https://*.vercel-storage.com https://server06.srvsh.com.br:7440 https://server06.srvsh.com.br:7440/stream;
  frame-src 'self' https://accounts.spotify.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
`.replace(/\s{2,}/g, ' ').trim();

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: cspHeader,
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
