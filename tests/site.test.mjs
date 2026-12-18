// Server-renders every route and checks content, navigation, FAQ, products, projects and the contact form.
// Run with: npm test
import { createServer } from 'vite'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
const server = await createServer({ root: process.cwd(), plugins: [react(), tailwindcss()], server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const App = (await server.ssrLoadModule('/src/App.jsx')).default
const data = await server.ssrLoadModule('/src/data/products.js')
const faqMod = await server.ssrLoadModule('/src/data/faqs.js')
const render = (url) => renderToString(React.createElement(StaticRouter, { location: url }, React.createElement(App)))
let fail = 0
const check = (name, ok, extra='') => { if(!ok) fail++; console.log(ok ? 'PASS' : 'FAIL', name, extra) }

for (const url of ['/', '/work', '/products', '/faq', '/privacy', '/terms', '/cookies', '/nope', '/products/missing']) {
  try { const html = render(url); check(`render ${url}`, html.length > 2000, `(${html.length} chars)`) }
  catch (e) { check(`render ${url}`, false, e.message) }
}

// FAQ content
const faqHtml = render('/faq')
const pub = faqMod.publishedFaqs()
check('FAQ published count', pub.length === 35, `${pub.length} published of ${faqMod.faqs.length}`)
check('FAQ hides unverified', !faqHtml.includes('Where is ARCLUME LABS based?') && !faqHtml.includes('international clients'))
check('FAQ has 5 categories', faqMod.faqCategories.every(c => faqHtml.includes(`id="${c.id}"`)))
check('FAQ JSON-LD present', faqHtml.includes('FAQPage'))
const acc=(faqHtml.match(/aria-expanded="false"[^>]*aria-controls="[a-z-]+-\d+-panel"/g)||[]).length
check('FAQ all 35 accordion buttons collapsed by default', acc === 35, `(found ${acc})`)
check('FAQ answers inert', (faqHtml.match(/inert=""/g)||[]).length >= 35)
check('FAQ final CTA', faqHtml.includes('Still have questions? Contact our team.'))

// Nav / footer / contact
const home = render('/')
for (const l of ['Home','Work','Products','Services','Process','About','Contact']) check(`nav has ${l}`, home.includes(`>${l}<`))
check('footer FAQ link', home.includes('href="/faq"'))
check('contact FAQ link', home.includes('Read the FAQ'))
check('no old gmail anywhere', !home.includes('gmail') && !faqHtml.includes('gmail'))
check('new email shown', home.includes('info@arclumelab.co.ke'))
check('no admin link public', !home.toLowerCase().includes('/admin'))

// Empty products
const empty = render('/products')
check('empty state', empty.includes('No products are listed yet.'))

// Fixture product (test only, not saved to the repo)
data.products.push({ id:'test-prod', name:'Test Product', category:'Testing', status:'In Development', tagline:'Tagline here.', overview:'Overview text.', problem:'A problem.', audience:['Teams'], features:['One','Two'], technical:[{label:'Hosting',value:'Cloud'}], pricing:'Test pricing', screenshots:[{src:'/x.jpg',alt:'Alt text'}], related:['test-two'] },
  { id:'test-two', name:'Second', category:'Testing', status:'Coming Soon', overview:'Two.' }, { id:'hidden', name:'Hidden', category:'Testing', status:'Available', overview:'x', published:false })
const list = render('/products')
check('catalogue lists published only', list.includes('Test Product') && list.includes('Second') && !list.includes('Hidden'))
check('status badges', list.includes('In Development') && list.includes('Coming Soon'))
const det = render('/products/test-prod')
for (const t of ['Test Product','The problem it solves','Who it is for','Features','Screenshots','Technical information','Pricing','Related products','Request a demo']) check(`detail has ${t}`, det.includes(t))
check('hidden product 404', render('/products/hidden').includes('This page isn&#x27;t part of the structure'))
const det2 = render('/products/test-two')
check('optional sections omitted', !det2.includes('The problem it solves') && !det2.includes('Pricing') && !det2.includes('Screenshots'))

// ---- Stage 2 checks
const projMod = await server.ssrLoadModule('/src/data/projects.js')
const svcMod = await server.ssrLoadModule('/src/data/services.js')
for (const p of projMod.projects) {
  const h = render('/work/' + p.id)
  check(`case study ${p.id}`, h.includes(p.title) && h.includes('Visit live site') && h.includes('What the site includes') && h.includes(p.url) && h.includes(projMod.projectTypeNotes[p.type].slice(0, 20)))
  check(`  no invented sections ${p.id}`, !h.includes('The challenge') && !h.includes('The solution') && !h.includes('>Technologies<'))
}
check('unknown project 404', render('/work/nope').includes('part of the structure'))
const w = render('/work')
check('work cards link to case studies', projMod.projects.every(p => w.includes('href="/work/' + p.id + '"')))
check('work cards keep live links', projMod.projects.every(p => w.includes('href="' + p.url + '"')))
data.products.length = 0
const clean = (html) => html.replace(/<!-- -->/g, '').replace(/&amp;/g, '&')
const h2 = clean(render('/'))
check('home cards keep live links + case study link', h2.includes('Read the case study') && h2.includes('arclume-freight.vercel.app'))
for (const s of svcMod.services) { check('service ' + s.id, h2.includes('Suited to:') && h2.includes('href="/?service=' + s.id + '#contact"') && h2.includes('Enquire about ' + s.title) && !!s.serves) }
check('contact: full name + phone + new select label', h2.includes('Full name') && h2.includes('Phone number') && h2.includes('Service or product of interest') && h2.includes('<optgroup label="Services">'))
check('no products optgroup when catalogue empty', !h2.includes('optgroup label="Products"'))
data.products.push({ id:'t1', name:'Tprod', category:'C', status:'Available', overview:'o' })
check('products optgroup appears with a product', clean(render('/')).includes('optgroup label="Products"'))
check('product demo CTA preselects', render('/products/t1').includes('href="/?product=t1#contact"'))
data.products.pop()

check('WhatsApp button -> wa.me/254743999130', clean(render('/')).includes('href="https://wa.me/254743999130?text='))
check('WhatsApp button opens safely', /wa\.me[^>]*target="_blank"[^>]*rel="noopener noreferrer"/.test(render('/')))
check('WhatsApp in contact details', clean(render('/')).includes('Chat on 0743 999 130'))
check('WhatsApp on every public page', ['/work','/faq','/products','/privacy','/work/arclume-freight'].every(u => render(u).includes('wa.me/254743999130')))
check('/admin route renders no site chrome or WhatsApp', !render('/admin').includes('wa.me') && !render('/admin').includes('Skip to'))
console.log(fail ? `\n${fail} FAILED` : '\nALL PASSED')
await server.close(); process.exit(fail ? 1 : 0)
