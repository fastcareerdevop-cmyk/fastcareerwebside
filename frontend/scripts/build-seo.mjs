import { mkdir, readFile, writeFile } from 'node:fs/promises';

const data = JSON.parse(await readFile(new URL('../src/data/siteSeo.json', import.meta.url), 'utf8'));
const dist = new URL('../dist/', import.meta.url);
const routeDirectory = new URL('seo-pages/', dist);
const template = await readFile(new URL('index.html', dist), 'utf8');
const escape = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const titleMarker = '<title>FAST Careers</title>';
if (!template.includes(titleMarker)) throw new Error('The SEO title marker is missing from index.html.');

function render(metadata, canonicalPath, indexable) {
  const { title, description } = metadata;
  const canonical = canonicalPath === undefined ? '' : data.origin + canonicalPath;
  const image = data.origin + data.shareImage;
  const homeSchema = canonicalPath === '/' ? {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': data.origin + '/#website', name: data.siteName, url: canonical, publisher: { '@id': data.origin + '/#organization' } },
      {
        '@type': 'Organization', '@id': data.origin + '/#organization',
        name: data.siteName, url: canonical, logo: data.origin + '/fast-careers-mark.svg',
        email: 'contact@fast-india.com', telephone: '+91 92291 13040',
      },
    ],
  } : null;
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta name="robots" content="${indexable ? 'index, follow' : 'noindex, follow'}" />`,
    canonical && `<link rel="canonical" href="${escape(canonical)}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="en_IN" />',
    `<meta property="og:site_name" content="${escape(data.siteName)}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    canonical && `<meta property="og:url" content="${escape(canonical)}" />`,
    `<meta property="og:image" content="${escape(image)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    homeSchema && `<script type="application/ld+json" id="site-structured-data">${JSON.stringify(homeSchema).replace(/</g, '\\u003c')}</script>`,
  ];
  return template.replace(titleMarker, () => tags.filter(Boolean).join('\n    '));
}

await mkdir(routeDirectory, { recursive: true });
for (const [path, metadata] of Object.entries(data.pages)) {
  const html = render(metadata, path, true);
  if (path === '/') await writeFile(new URL('index.html', dist), html);
  for (const route of [path, ...(metadata.aliases ?? [])]) {
    if (route !== '/') await writeFile(new URL(route.slice(1) + '.html', routeDirectory), html);
  }
}
await writeFile(new URL('_job.html', routeDirectory), render(data.jobDetails, undefined, true));
await writeFile(new URL('_unlisted.html', routeDirectory), render(data.unlisted, undefined, false));

const urls = Object.keys(data.pages).map(path => `  <url><loc>${escape(data.origin + path)}</loc></url>`).join('\n');
await writeFile(new URL('sitemap.xml', dist),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await writeFile(new URL('robots.txt', dist), `User-agent: *\nDisallow: /api/\n\nSitemap: ${data.origin}/sitemap.xml\n`);
