// Writes public/sitemap.xml from the site's routes and data files. Runs automatically before `npm run build`.
import { writeFileSync } from 'node:fs'
import { SITE_URL } from '../src/data/business.js'
import { products } from '../src/data/products.js'
import { projects } from '../src/data/projects.js'

// Published products stored in the database (needs the public Supabase variables at build time).
let dbProducts = []
let dbProjects = []
const base = process.env.VITE_SUPABASE_URL
const anon = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
if (base && anon) {
  try {
    const res = await fetch(`${base}/rest/v1/products?select=slug&published=eq.true`, { headers: { apikey: anon, Authorization: `Bearer ${anon}` } })
    if (res.ok) dbProducts = (await res.json()).map((row) => row.slug)
    const pr = await fetch(`${base}/rest/v1/projects?select=slug&published=eq.true`, { headers: { apikey: anon, Authorization: `Bearer ${anon}` } })
    if (pr.ok) dbProjects = (await pr.json()).map((row) => row.slug)
  } catch {
    // The static list below is still written if the database cannot be reached.
  }
}

const paths = [
  '/',
  '/work',
  ...(dbProjects.length ? dbProjects : projects.map((p) => p.id)).map((id) => `/work/${id}`),
  '/products',
  ...new Set([...products.filter((p) => p.published !== false).map((p) => p.id), ...dbProducts]).values().map((id) => `/products/${id}`),
  '/faq',
  '/privacy',
  '/terms',
  '/cookies',
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc></url>`).join('\n')}
</urlset>
`
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml)
console.log(`sitemap.xml written with ${paths.length} URLs`)
