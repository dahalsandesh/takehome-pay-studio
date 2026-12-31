import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://takehome-pay-studio.dahalsandesh55.workers.dev';
const ROUTES = [
  '/',
  '/paycheck-calculator',
  '/paycheck/us',
  '/paycheck/uk',
  '/paycheck/canada',
  '/paycheck/australia',
  '/compare-offers',
  '/hourly-to-salary',
  '/about',
  '/privacy',
];

const pub = path.resolve('public');
fs.mkdirSync(pub, { recursive: true });
fs.writeFileSync(
  path.join(pub, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ROUTES.map((r) => `  <url><loc>${BASE}${r}</loc><changefreq>monthly</changefreq><priority>${r === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n')}\n</urlset>\n`,
);
fs.writeFileSync(path.join(pub, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
console.log(`Generated sitemap.xml (${ROUTES.length} URLs) and robots.txt`);
