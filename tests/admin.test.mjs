// Dashboard behaviour in a simulated browser: sign-in gate, password reset, statuses, CSV safety.
import { JSDOM } from 'jsdom'
const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'https://arclumelab.co.ke/admin' })
for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'Node', 'MutationObserver']) Object.defineProperty(globalThis, k, { value: dom.window[k] ?? dom.window, configurable: true })
globalThis.IS_REACT_ACT_ENVIRONMENT = true
const { createServer } = await import('vite')
const React = (await import('react')).default
const { act } = await import('react')
const { createRoot } = await import('react-dom/client')
const react = (await import('@vitejs/plugin-react')).default
const server = await createServer({ root: process.cwd(), plugins: [react()], server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const AdminRoute = (await server.ssrLoadModule('/src/admin/AdminRoute.jsx')).default
const AdminApp = (await server.ssrLoadModule('/src/admin/AdminApp.jsx')).default
const { toCsv, csvCell } = await server.ssrLoadModule('/src/admin/csv.js')
let fail = 0
const check = (name, ok, extra = '') => { if (!ok) fail++; console.log(ok ? 'PASS' : 'FAIL', name, extra) }
const sleep = (ms = 40) => act(async () => { await new Promise((r) => setTimeout(r, ms)) })
const text = () => document.body.textContent
const click = (el) => act(async () => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })) })
const btn = (t) => [...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(t))
const setv = (el, v) => act(async () => { Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new window.Event('input', { bubbles: true })) })
const submit = () => act(async () => { document.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })) })
const mount = async (el) => { document.body.innerHTML = '<div id="root"></div>'; const root = createRoot(document.getElementById('root')); await act(async () => root.render(el)); await sleep(); return root }

// ---------- CSV
check('CSV: formula-looking values are neutralised', csvCell('=HYPERLINK("http://evil","x")') === `"'=HYPERLINK(""http://evil"",""x"")"` && csvCell('+1 555').startsWith(`"'+`) && csvCell('@SUM(A1)').startsWith(`"'@`) && csvCell('-2+3').startsWith(`"'-`))
check('CSV: quotes doubled, newlines kept inside the cell', csvCell('say "hi"\nthere') === '"say ""hi""\nthere"')
const rows = [{ reference: 'AL-2611-0001', created_at: '2026-11-21T10:00:00Z', name: '=cmd|x', email: 'a@b.co', phone: '', organization: null, interest: 'Systems & ERP', timeline: 'Within 1 month', budget: '', status: 'quoted', message: 'Hello, "world"', internal_notes: '' }]
const csv = toCsv(rows, [{ id: 'quoted', label: 'Quoted' }])
check('CSV: BOM, header, status label, reference', csv.startsWith('\uFEFF"Reference","Received"') && csv.includes('"Quoted"') && csv.includes('"AL-2611-0001"') && csv.includes(`"'=cmd|x"`))

// ---------- fake Supabase client
function fakeClient({ session = null, admins = [], resetError = null, updateError = null } = {}) {
  let listener; const calls = { reset: [], update: [] }; const state = { session }
  return { calls, state,
    auth: {
      getSession: async () => ({ data: { session: state.session } }),
      onAuthStateChange: (cb) => { listener = cb; return { data: { subscription: { unsubscribe() {} } } } },
      signInWithPassword: async () => ({ error: { status: 400 } }),
      signOut: async () => { state.session = null; listener('SIGNED_OUT', null) },
      resetPasswordForEmail: async (email, options) => { calls.reset.push({ email, options }); return { error: resetError } },
      updateUser: async (attrs) => { calls.update.push(attrs); return { error: updateError } },
    },
    from: () => ({ select: () => ({ eq: (c, v) => ({ maybeSingle: async () => ({ data: admins.includes(v) ? { user_id: v } : null, error: null }) }) }) }),
    fire: (event, s) => listener(event, s),
  }
}

// ---------- forgot password
let c = fakeClient()
await mount(React.createElement(AdminRoute, { client: c }))
check('sign-in offers "Forgot your password?"', !!btn('Forgot your password?'))
await click(btn('Forgot your password?')); await setv(document.querySelector('#reset-email'), 'nobody@example.com'); await submit(); await sleep()
check('reset link requested with redirect back to /admin', c.calls.reset[0]?.email === 'nobody@example.com' && c.calls.reset[0].options.redirectTo === 'https://arclumelab.co.ke/admin')
check('same neutral message whether or not the account exists', text().includes('If an admin account exists for that address'))
c = fakeClient({ resetError: { status: 429 } })
await mount(React.createElement(AdminRoute, { client: c }))
await click(btn('Forgot your password?')); await setv(document.querySelector('#reset-email'), 'a@b.co'); await submit(); await sleep()
check('rate-limited reset shows a retry message', text().includes('Too many requests') && !text().includes('Check your email'))

// ---------- recovery link
dom.window.location.hash = '#access_token=abc&type=recovery'
c = fakeClient({ session: { user: { id: 'u1', email: 'norbtony2268@gmail.com' } }, admins: ['u1'] })
await mount(React.createElement(AdminRoute, { client: c }))
check('reset link lands on "Choose a new password", NOT the dashboard', text().includes('Choose a new password') && !text().includes('Overview'))
await setv(document.querySelector('#new-password'), 'short'); await setv(document.querySelector('#confirm-password'), 'short'); await submit()
check('short password refused', text().includes('at least 12 characters') && c.calls.update.length === 0)
await setv(document.querySelector('#new-password'), 'a long passphrase here'); await setv(document.querySelector('#confirm-password'), 'a different passphrase'); await submit()
check('mismatched passwords refused', text().includes('do not match') && c.calls.update.length === 0)
await setv(document.querySelector('#confirm-password'), 'a long passphrase here'); await submit(); await sleep(80)
check('new password saved, then normal admin check runs', c.calls.update[0]?.password === 'a long passphrase here' && text().includes('Overview'))
check('reset tokens removed from the address bar', !dom.window.location.hash)
c = fakeClient({ session: { user: { id: 'u9', email: 'x@y.co' } }, admins: [], updateError: { message: 'expired' } })
dom.window.location.hash = '#access_token=abc&type=recovery'
await mount(React.createElement(AdminRoute, { client: c }))
await setv(document.querySelector('#new-password'), 'a long passphrase here'); await setv(document.querySelector('#confirm-password'), 'a long passphrase here'); await submit(); await sleep()
check('expired link shows a clear error and no dashboard', text().includes('link may have expired') && !text().includes('Overview'))
dom.window.location.hash = ''

// ---------- statuses, reference, timeline, export
const enquiries = [
  { id: '1', created_at: '2026-11-21T09:00:00Z', updated_at: '2026-11-21T09:00:00Z', name: 'Amina', email: 'a@x.co', organization: '', phone: '', interest: 'Systems & ERP', budget: '', timeline: 'Within 1 month', reference: 'AL-2611-0001', message: 'A message that is long enough.', status: 'quoted', internal_notes: '' },
  { id: '2', created_at: '2026-11-21T08:00:00Z', updated_at: '2026-11-21T08:00:00Z', name: 'Brian', email: 'b@x.co', organization: '', phone: '', interest: 'Digital', budget: '', timeline: '', reference: 'AL-2611-0002', message: 'Another long enough message.', status: 'won', internal_notes: '' },
  { id: '3', created_at: '2026-11-21T07:00:00Z', updated_at: '2026-11-21T07:00:00Z', name: 'Grace', email: 'g@x.co', organization: '', phone: '', interest: 'Digital', budget: '', timeline: '', reference: 'AL-2611-0003', message: 'Third long enough message.', status: 'new', internal_notes: '' },
]
const adapter = { listEnquiries: async () => structuredClone(enquiries), updateEnquiry: async (id, patch) => ({ ...enquiries.find((e) => e.id === id), ...patch }), deleteEnquiry: async () => {} }
await mount(React.createElement(AdminApp, { adapter }))
const stat = (label) => [...document.querySelectorAll('p')].find((p) => p.textContent === label)?.nextSibling?.textContent
check('overview counts Quoted and Won', stat('Quoted') === '1' && stat('Won') === '1' && stat('New') === '1' && stat('Total enquiries') === '3')
await click([...document.querySelectorAll('nav button')].find((b) => b.textContent.includes('Enquiries'))); await sleep()
check('Export button offers the current list', !!btn('Export 3 to CSV'))
await click([...document.querySelectorAll('button[aria-pressed]')].find((b) => b.textContent.startsWith('Quoted'))); await sleep()
check('filter by Quoted narrows the export', !!btn('Export 1 to CSV'))
await click([...document.querySelectorAll('button[aria-pressed]')].find((b) => b.textContent.startsWith('All')))
await click([...document.querySelectorAll('li button')].find((b) => b.textContent.includes('Amina')))
check('detail shows reference and timeline', text().includes('AL-2611-0001') && text().includes('Within 1 month'))
check('status list offers all six statuses', [...document.querySelectorAll('#enquiry-status option')].map((o) => o.textContent).join(',') === 'New,In progress,Quoted,Won,Resolved,Archived')

console.log(fail ? `\n${fail} FAILED` : '\nALL PASSED'); await server.close(); process.exitCode = fail ? 1 : 0
