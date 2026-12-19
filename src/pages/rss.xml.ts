import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const SITE_URL = 'https://flipphillips.com';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function cleanExcerpt(raw?: string): string {
  return (raw || '')
    .replace(/\[Read More\]\(.*?\)/gi, '')
    .replace(/\[Read More\].*$/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const GET: APIRoute = async () => {
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => new Date(b.data.date || 0).getTime() - new Date(a.data.date || 0).getTime()
  );

  const lastBuildDate = posts[0]?.data.date
    ? new Date(posts[0].data.date).toUTCString()
    : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const slug = post.data.slug || post.id.replace(/\.mdx?$/, '');
      const url = `${SITE_URL}/folklore/${slug}/`;
      const description =
        cleanExcerpt(post.data.excerpt) ||
        `${post.data.title} — Archival story and research notes by Flip Phillips.`;
      const pubDate = post.data.date ? new Date(post.data.date).toUTCString() : null;
      const categories = [...(post.data.categories || []), ...(post.data.tags || [])];

      return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>${
        pubDate ? `\n      <pubDate>${pubDate}</pubDate>` : ''
      }
      <description>${escapeXml(description)}</description>${categories
        .map((c) => `\n      <category>${escapeXml(c)}</category>`)
        .join('')}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Flip Phillips — Folklore &amp; Dispatches</title>
    <link>${SITE_URL}/folklore/</link>
    <description>Research notes, computer graphics folklore, perception, and dispatches by Flip Phillips.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
