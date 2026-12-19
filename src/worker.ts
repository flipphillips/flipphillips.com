interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

const CANONICAL_ORIGIN = 'https://flipphillips.com';

// Note: www.flipphillips.com -> flipphillips.com (301) and http -> https
// are handled upstream by Cloudflare Dashboard Redirect Rules / Always Use HTTPS.
function canonicalizeLegacyPath(pathname: string): string | null {
  if (pathname === '/blog' || pathname === '/blog/' || pathname === '/bloggery' || pathname === '/bloggery/') {
    return '/folklore/';
  }
  const match = pathname.match(/^\/(?:blog|bloggery)\/(.+?)\/?$/);
  if (match) {
    return `/folklore/${match[1]}/`;
  }
  return null;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const isProd = url.hostname === 'flipphillips.com' || url.hostname === 'www.flipphillips.com';
    const origin = isProd ? CANONICAL_ORIGIN : url.origin;

    // 1. Single-hop permanent redirect for legacy /blog and /bloggery routes
    const legacyTarget = canonicalizeLegacyPath(url.pathname);
    if (legacyTarget) {
      return Response.redirect(`${origin}${legacyTarget}${url.search}`, 301);
    }

    // 2. Serve static assets; upgrade Cloudflare's built-in 307 trailing-slash redirect to permanent absolute 308
    const response = await env.ASSETS.fetch(request);
    if (response.status === 307) {
      const location = response.headers.get('location');
      if (location) {
        const resolved = new URL(location, origin);
        return Response.redirect(`${origin}${resolved.pathname}${resolved.search}`, 308);
      }
    }

    return response;
  },
};
