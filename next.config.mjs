/** @type {import('next').NextConfig} */
const nextConfig = {
    // Basic Next.js configuration
    experimental: {
        serverComponentsExternalPackages: ["bcryptjs"]
    }
};

export default nextConfig;
