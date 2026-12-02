// Builds sitemap.xml from the site's pages: node build-sitemap.mjs (run before committing a page change).
// <lastmod> = the page's last change: the last commit that touched it, or now if it has uncommitted changes.
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const run = c => execSync(c, { encoding: 'utf8' }).trim();
const iso = d => new Date(d).toISOString().replace(/\.\d+Z$/, 'Z');
const urls = run('git ls-files "*.html"').split('\n').filter(f => !f.includes('/') && f !== '404.html').sort((a, b) => (b === 'index.html') - (a === 'index.html')).map(f => {
  const dirty = run(`git status --porcelain -- ${f}`);
  return `  <url>\n    <loc>https://www.bruitbrothers.com/${f === 'index.html' ? '' : f.replace(/\.html$/, '')}</loc>\n    <lastmod>${iso(dirty ? Date.now() : run(`git log -1 --format=%cI -- ${f}`))}</lastmod>\n  </url>`;
});
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
