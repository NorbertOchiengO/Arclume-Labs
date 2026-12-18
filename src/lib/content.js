// Public content read from the database (published rows only, enforced by row-level security).
// When the database is not configured, or a request fails, the pages fall back to the static data
// files in src/data, so the website never shows an error where content should be.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const contentConfigured = Boolean(url && key)

async function rest(path) {
  const response = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
  if (!response.ok) throw new Error(`Content request failed (${response.status})`)
  return response.json()
}

export const mapFaqRow = (row) => ({
  category: row.category,
  question: row.question,
  answer: String(row.answer).split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
  link: row.link_label && row.link_to ? { label: row.link_label, to: row.link_to } : undefined,
})

export const mapProductRow = (row) => ({
  id: row.slug,
  name: row.name,
  category: row.category,
  status: row.status,
  tagline: row.tagline || undefined,
  overview: row.overview,
  problem: row.problem || undefined,
  audience: row.audience ?? [],
  industries: row.industries ?? [],
  features: row.features ?? [],
  technical: Array.isArray(row.technical) ? row.technical : [],
  pricing: row.pricing || undefined,
  image: row.image_url || undefined,
  related: row.related ?? [],
})

export const fetchFaqs = async () =>
  (await rest('faqs?select=category,question,answer,link_label,link_to&published=eq.true&order=position.asc')).map(mapFaqRow)

export const fetchProducts = async () =>
  (await rest('products?select=slug,name,category,status,tagline,overview,problem,audience,industries,features,technical,pricing,image_url,related&published=eq.true&order=position.asc,created_at.asc')).map(mapProductRow)

const DEFAULT_PALETTE = { bg: '#171A19', fg: '#F6F5F1', accent: '#8FA7FF' }

export const mapProjectRow = (r) => ({
  id: r.slug,
  title: r.title,
  category: r.category,
  type: r.type,
  description: r.description,
  highlights: r.highlights ?? [],
  challenge: r.challenge || undefined,
  solution: r.solution || undefined,
  technologies: r.technologies ?? [],
  url: r.url,
  altUrl: r.alt_url || undefined,
  altLabel: r.alt_label || undefined,
  sourceUrl: r.source_url || undefined,
  image: r.image_url || undefined,
  palette: r.palette ?? DEFAULT_PALETTE,
  featured: !!r.featured,
})

export const mapServiceRow = (r) => ({
  id: r.slug,
  number: r.number,
  title: r.title,
  description: r.description,
  serves: r.serves || undefined,
  capabilities: r.capabilities ?? [],
})

// Settings override the built-in defaults field by field; anything left empty keeps the default.
export const mapSettings = (r, base) => ({
  business: {
    ...base,
    email: r.contact_email || base.email,
    phones: Array.isArray(r.phones) && r.phones.length ? r.phones : base.phones,
    whatsapp: r.whatsapp_number ? { display: r.whatsapp_display || base.whatsapp.display, number: r.whatsapp_number } : base.whatsapp,
    legalName: r.legal_name || '',
    registrationNumber: r.registration_number || '',
    postalAddress: r.postal_address || '',
  },
  socialLinks: Array.isArray(r.social_links) ? r.social_links.filter((l) => l?.href?.startsWith('https://')) : [],
  footerOverview: r.footer_overview || '',
  homeMeta: { title: r.home_meta_title || '', description: r.home_meta_description || '' },
})

export const fetchProjects = async () =>
  (await rest('projects?select=slug,title,category,type,description,highlights,challenge,solution,technologies,url,alt_url,alt_label,source_url,image_url,palette,featured&published=eq.true&order=position.asc,created_at.asc')).map(mapProjectRow)
export const fetchServices = async () =>
  (await rest('services?select=slug,number,title,description,serves,capabilities&visible=eq.true&order=position.asc')).map(mapServiceRow)
export const fetchSettings = async () => (await rest('site_settings?select=*&limit=1'))[0] ?? null
