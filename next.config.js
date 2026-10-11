/** @type {import('next').NextConfig} */

// The backend base URL is read only from the environment (.env / platform env).
// Do not hardcode backend hosts here; set LARAVEL_API_URL instead.
const laravelApiUrl = (process.env.LARAVEL_API_URL || '').trim().replace(/\/+$/, '');

const backendHost = (() => {
    if (!laravelApiUrl) return null;
    try {
        return new URL(laravelApiUrl).hostname;
    } catch {
        return null;
    }
})();

module.exports = {
    images: {
        // Remote images are served by the configured backend host.
        domains: backendHost ? [backendHost] : [],
    },
    eslint: {
        // Warning: This allows production builds to successfully complete even if
        // your project has ESLint errors.
        ignoreDuringBuilds: true,
    },
    async rewrites() {
        if (!laravelApiUrl) {
            console.warn(
                '[next.config] LARAVEL_API_URL is not set; /api/* rewrites are disabled. Set it in .env.',
            );
            return [];
        }

        return [
            {
                source: '/api/:path*',
                destination: `${laravelApiUrl}/api/:path*`,
            },
        ];
    },
}
