import process from 'node:process';
import { PAGES } from './src/data/pages.js';
import { CONTACT, OFFICES, SOCIAL_LINKS } from './src/data/site.js';

// Link previews and sitemaps need full addresses. Vercel supplies the live domain at build time;
// set SITE_URL to override it.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE_URL = (process.env.SITE_URL || (host ? `https://${host}` : 'https://elogixa.vercel.app')).replace(/\/$/, '');

const { title, description } = PAGES['/'];

const business = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Elogixa',
    legalName: CONTACT.company,
    url: SITE_URL,
    logo: `${SITE_URL}/elogixa-logo.png`,
    email: CONTACT.email,
    telephone: CONTACT.phone,
    address: OFFICES.map(({ city, addressLines, postalCode }) => ({
        '@type': 'PostalAddress',
        streetAddress: addressLines.slice(0, -1).join(', '),
        addressLocality: city,
        addressRegion: 'Karnataka',
        postalCode,
        addressCountry: 'IN',
    })),
    sameAs: SOCIAL_LINKS.map(({ url }) => url),
};

const meta = (key, name, content) => ({ tag: 'meta', attrs: { [key]: name, content }, injectTo: 'head' });

const robots = `User-agent: *\nDisallow: /admin/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(PAGES).map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')}
</urlset>
`;

// Adds the link preview, business details, robots.txt and sitemap.xml to the build.
export default function seo() {
    return {
        name: 'elogixa-seo',
        transformIndexHtml: () => [
            { tag: 'title', children: title, injectTo: 'head' },
            meta('name', 'description', description),
            meta('property', 'og:type', 'website'),
            meta('property', 'og:site_name', 'Elogixa'),
            meta('property', 'og:title', title),
            meta('property', 'og:description', description),
            meta('property', 'og:image', `${SITE_URL}/social-preview.jpg`),
            meta('property', 'og:image:width', '1200'),
            meta('property', 'og:image:height', '630'),
            meta('property', 'og:image:alt', 'Elogixa: we run, build and repair business IT'),
            meta('name', 'twitter:card', 'summary_large_image'),
            { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(business), injectTo: 'head' },
        ],
        generateBundle() {
            this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
            this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
        },
    };
}
