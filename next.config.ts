import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // The API builds its Stripe and e-mail return links with English paths.
  async redirects() {
    return [
      { source: '/cart', destination: '/panier', permanent: true },
      { source: '/account/orders/:id', destination: '/compte/commandes/:id', permanent: true },
    ];
  },
};

export default nextConfig;
