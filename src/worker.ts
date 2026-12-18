interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

const CANONICAL_ORIGIN = 'https://flipphillips.com';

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
    const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';

    // 1. Canonicalize host (www -> apex) and protocol (http -> https) in a single permanent hop
    if (!isLocal && (url.hostname === 'www.flipphillips.com' || url.protocol === 'http:')) {
      const legacyTarget = canonicalizeLegacyPath(url.pathname);
      let targetPath = legacyTarget ?? url.pathname;
      // Add trailing slash on extensionless paths so www/http hits don't incur a second hop
      if (!targetPath.endsWith('/') && !/\/[^/]+\.[a-zA-Z0-9]+$/.test(targetPath)) {
        targetPath += '/';
      }
      return Response.redirect(`${CANONICAL_ORIGIN}${targetPath}${url.search}`, 308);
    }

    // 2. Single-hop permanent redirect for legacy /blog and /bloggery routes
    const legacyTarget = canonicalizeLegacyPath(url.pathname);
    if (legacyTarget) {
      const origin = isLocal ? url.origin : CANONICAL_ORIGIN;
      return Response.redirect(`${origin}${legacyTarget}${url.search}`, 301);
    }

    // 3. Serve static assets; upgrade Cloudflare's built-in 307 trailing-slash redirect to permanent absolute 308
    const response = await env.ASSETS.fetch(request);
    if (response.status === 307) {
      const location = response.headers.get('location');
      if (location) {
        const resolved = new URL(location, isLocal ? url.origin : CANONICAL_ORIGIN);
        const target = isLocal
          ? resolved.toString()
          : `${CANONICAL_ORIGIN}${resolved.pathname}${resolved.search}`;
        return Response.redirect(target, 308);
      }
    }

    return response;
  },
};
