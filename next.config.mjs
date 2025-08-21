import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
        // Add alias for server directory
        config.resolve.alias = {
            ...config.resolve.alias,
            '@server': path.join(__dirname, 'server'),
        };
        
        return config;
    },
};

export default nextConfig;
