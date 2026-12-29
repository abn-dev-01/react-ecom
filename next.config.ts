import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Attachments may be 2 MB. The default limit is 1 MB and also counts the
      // multipart overhead, so leave some room.
      bodySizeLimit: "3mb",
    },
  },
  async redirects() {
    // The storefront moved under /shop when the dashboard took over the root.
    return [{ source: "/cart", destination: "/shop/cart", permanent: false }];
  },
};

export default nextConfig;
