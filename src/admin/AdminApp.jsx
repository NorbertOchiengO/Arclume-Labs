import { useCallback, useEffect, useMemo, useState } from 'react'
import { downloadCsv } from './csv.js'
import FaqManager from './FaqManager.jsx'
import ProductManager from './ProductManager.jsx'
import ProjectManager from './ProjectManager.jsx'
import ServiceManager from './ServiceManager.jsx'
import SettingsManager from './SettingsManager.jsx'
import { ArrowLeft, Building2, Inbox, Layers, LayoutDashboard, Mail, Package, Phone, Search, Settings, Trash2, Briefcase, FileText } from 'lucide-react'

// Admin dashboard UI. It is independent of where the data lives: everything goes through `adapter`,
//   adapter.listEnquiries()              -> Promise<enquiry[]>
//   adapter.updateEnquiry(id, patch)     -> Promise<enquiry>   (patch: { status?, internal_notes? })
//   adapter.deleteEnquiry(id)            -> Promise<void>
// `content` (optional) manages FAQs and products; see contentAdapter.js. Without it those sections show as not available.
// Real data access (Supabase, with sign-in) is wired in separately. Nothing here fakes saving.

export const STATUSES = [
  { id: 'new', label: 'New' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'won', label: 'Won' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'archived', label: 'Archived' },
]
const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.label ?? id

const badgeStyles = {
  new: 'bg-electric text-white border-electric',
  in_progress: 'bg-pale text-electric border-electric/30',
  quoted: 'border-electric text-electric',
  won: 'bg-success text-white border-success',
  resolved: 'bg-success/5 text-success border-success/30',
  archived: 'text-slate border-obsidian/20',
}

function StatusPill({ status }) {
  return <span className={`label-mono inline-flex w-fit rounded-md border px-2 py-0.5 ${badgeStyles[status]}`}>{statusLabel(status)}</span>
}

const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'products', label: 'Products', icon: Package, soon: true },
  { id: 'projects', label: 'Projects', icon: Briefcase, soon: true },
  { id: 'services', label: 'Services', icon: Layers, soon: true },
  { id: 'faqs', label: 'FAQs', icon: FileText, soon: true },
  { id: 'settings', label: 'Settings', icon: Settings, soon: true },
]

function StatCard({ label, value, highlight }) {
  return (
    <div className={`rounded-lg border p-5 ${highlight ? 'border-electric/40 bg-pale' : 'border-obsidian/10 bg-paper'}`}>
      <p className="label-mono text-slate">{label}</p>
      <p className={`mt-3 font-display text-4xl font-semibold ${highlight ? 'text-electric' : ''}`}>{value}</p>
    </div>
  )
}

function EnquiryRow({ item, onOpen, active }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-current={active ? 'true' : undefined}
        className={`flex min-h-16 w-full items-center gap-4 border-b border-obsidian/10 px-4 py-3 text-left transition-colors hover:bg-pale/60 ${active ? 'bg-pale' : ''}`}
      >
        <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${item.status === 'new' ? 'bg-electric' : 'bg-transparent'}`} />
        <span className="min-w-0 flex-1">
          <span className={`block truncate ${item.status === 'new' ? 'font-semibold' : 'font-medium'}`}>{item.name}</span>
          <span className="block truncate text-sm text-slate">{item.interest}</span>
        </span>
        <span className="hidden shrink-0 text-right text-xs text-slate sm:block">{formatDate(item.created_at)}</span>
        <StatusPill status={item.status} />
      </button>
    </li>
  )
}

function Detail({ item, adapter, onChange, onDeleted, onBack }) {
  const [notes, setNotes] = useState(item.internal_notes)
  const [state, setState] = useState('idle') // idle | saving | saved | error
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    setNotes(item.internal_notes)
    setState('idle')
    setConfirming(false)
  }, [item.id, item.internal_notes])

  const save = async (patch) => {
    setState('saving')
    try {
      onChange(await adapter.updateEnquiry(item.id, patch))
      setState('saved')
    } catch {
      setState('error')
    }
  }

  const remove = async () => {
    try {
      await adapter.deleteEnquiry(item.id)
      onDeleted(item.id)
    } catch {
      setState('error')
      setConfirming(false)
    }
  }

  const meta = [
    { icon: Mail, label: 'Email', value: <a className="text-electric underline underline-offset-2" href={`mailto:${item.email}`}>{item.email}</a> },
    item.phone && { icon: Phone, label: 'Phone', value: <a className="text-electric underline underline-offset-2" href={`tel:${item.phone}`}>{item.phone}</a> },
    item.reference && { icon: Inbox, label: 'Reference', value: item.reference },
    item.organization && { icon: Building2, label: 'Organisation', value: item.organization },
  ].filter(Boolean)

  return (
    <div className="rounded-lg border border-obsidian/10 bg-paper p-5 sm:p-6">
      <button type="button" onClick={onBack} className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate hover:text-electric lg:hidden">
        <ArrowLeft aria-hidden="true" className="h-4 w-4" /> All enquiries
      </button>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">{item.name}</h2>
          <p className="mt-1 text-sm text-slate">Received {formatDate(item.created_at)}</p>
        </div>
        <StatusPill status={item.status} />
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        {meta.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3">
            <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-slate" />
            <div className="min-w-0">
              <dt className="label-mono text-slate">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          </div>
        ))}
        <div>
          <dt className="label-mono text-slate">Interested in</dt>
          <dd>{item.interest}</dd>
        </div>
        {item.budget && (
          <div>
            <dt className="label-mono text-slate">Budget</dt>
            <dd>{item.budget}</dd>
          </div>
        )}
        {item.timeline && (
          <div>
            <dt className="label-mono text-slate">Timeline</dt>
            <dd>{item.timeline}</dd>
          </div>
        )}
      </dl>

      <h3 className="label-mono mt-7 text-slate">Message</h3>
      <p className="mt-2 whitespace-pre-wrap leading-relaxed">{item.message}</p>

      <div className="mt-7 grid gap-5 border-t border-obsidian/10 pt-6">
        <div>
          <label htmlFor="enquiry-status" className="label-mono text-slate">Status</label>
          <select
            id="enquiry-status"
            value={item.status}
            onChange={(e) => save({ status: e.target.value })}
            className="mt-2 min-h-12 w-full rounded-md border border-obsidian/25 bg-paper px-4 text-base hover:border-obsidian/50 focus:border-electric sm:w-60"
          >
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="enquiry-notes" className="label-mono text-slate">Internal notes (never shown to the visitor)</label>
          <textarea
            id="enquiry-notes"
            rows={4}
            value={notes}
            onChange={(e) => { setNotes(e.target.value); setState('idle') }}
            className="mt-2 w-full rounded-md border border-obsidian/25 bg-paper px-4 py-3 text-base hover:border-obsidian/50 focus:border-electric"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={notes === item.internal_notes || state === 'saving'}
              onClick={() => save({ internal_notes: notes })}
              className="min-h-11 rounded-md bg-obsidian px-5 text-sm font-medium text-porcelain transition-colors hover:bg-electric disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save notes
            </button>
            <span role="status" className="text-sm text-slate">
              {state === 'saving' && 'Saving…'}
              {state === 'saved' && 'Saved.'}
              {state === 'error' && <span className="text-error">Could not save. Please try again.</span>}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-obsidian/10 pt-6">
        <a
          href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: your enquiry about ${item.interest}`)}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-obsidian/25 px-5 text-sm font-medium hover:border-obsidian hover:bg-paper"
        >
          <Mail aria-hidden="true" className="h-4 w-4" /> Reply by email
        </a>
        {confirming ? (
          <div role="alertdialog" aria-label="Confirm delete" className="flex flex-wrap items-center gap-3">
            <span className="text-sm">Delete this enquiry permanently?</span>
            <button type="button" onClick={remove} className="min-h-11 rounded-md bg-error px-4 text-sm font-medium text-white">Delete</button>
            <button type="button" onClick={() => setConfirming(false)} className="min-h-11 px-3 text-sm font-medium text-slate hover:text-obsidian">Cancel</button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-medium text-error hover:underline">
            <Trash2 aria-hidden="true" className="h-4 w-4" /> Delete
          </button>
        )}
      </div>
    </div>
  )
}

export default function AdminApp({ adapter, content, userEmail, onSignOut, signOutLabel = 'Sign out', preview = false }) {
  const [view, setView] = useState('overview')
  const [items, setItems] = useState(null)
  const [error, setError] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [counts2, setCounts2] = useState(null)

  const load = useCallback(() => {
    setError(false)
    adapter.listEnquiries().then(setItems).catch(() => setError(true))
  }, [adapter])
  useEffect(load, [load])
  useEffect(() => {
    if (!content) return
    Promise.all([content.listProducts(), content.listProjects()])
      .then(([products, projects]) => setCounts2({ products: products.filter((r) => r.published).length, drafts: products.filter((r) => !r.published).length, projects: projects.filter((r) => r.published).length }))
      .catch(() => setCounts2(null))
  }, [content])

  const counts = useMemo(() => {
    const c = { all: items?.length ?? 0 }
    STATUSES.forEach((s) => (c[s.id] = items?.filter((i) => i.status === s.id).length ?? 0))
    return c
  }, [items])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (items ?? []).filter(
      (i) =>
        (filter === 'all' || i.status === filter) &&
        (!q || [i.name, i.email, i.organization, i.interest, i.message].some((v) => v?.toLowerCase().includes(q))),
    )
  }, [items, query, filter])

  const selected = items?.find((i) => i.id === selectedId)
  const replace = (row) => setItems((cur) => cur.map((i) => (i.id === row.id ? row : i)))
  const open = (id) => { setSelectedId(id); setView('enquiries') }
  const nav = NAV.map((n) => (content ? { ...n, soon: false } : n))
  const current = nav.find((n) => n.id === view)
  const dataView = view === 'overview' || view === 'enquiries'

  return (
    <div className="min-h-screen bg-porcelain text-obsidian">
      {preview && (
        <p className="bg-obsidian px-4 py-2 text-center text-xs text-white">
          Preview with sample data. Nothing here is real, and nothing is saved.
        </p>
      )}
      <header className="sticky top-0 z-30 border-b border-obsidian/10 bg-porcelain/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img src="/arclume-mark.webp" alt="" width="28" height="28" className="h-7 w-7" />
            <span className="font-display text-lg font-semibold">ARCLUME LABS</span>
            <span className="label-mono rounded-md border border-obsidian/20 px-2 py-0.5 text-slate">Admin</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            {userEmail && <span className="hidden max-w-[16rem] truncate text-slate sm:inline">{userEmail}</span>}
            {onSignOut && <button type="button" onClick={onSignOut} className="min-h-11 font-medium hover:text-electric">{signOutLabel}</button>}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[13rem_1fr] lg:py-10">
        <nav aria-label="Admin sections" className="mb-6 flex gap-1 overflow-x-auto lg:mb-0 lg:flex-col lg:overflow-visible">
          {nav.map(({ id, label, icon: Icon, soon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              aria-current={view === id ? 'page' : undefined}
              className={`flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${view === id ? 'bg-obsidian text-porcelain' : 'hover:bg-pale'}`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              <span>{label}</span>
              {id === 'enquiries' && counts.new > 0 && (
                <span aria-label={`${counts.new} new`} className="ml-auto rounded-full bg-electric px-2 py-0.5 text-xs text-white">{counts.new}</span>
              )}
              {soon && <span className="label-mono ml-auto hidden text-[10px] opacity-60 lg:inline">Soon</span>}
            </button>
          ))}
        </nav>

        <main className="min-w-0">
          {content && view === 'faqs' && <FaqManager content={content} />}
          {content && view === 'products' && <ProductManager content={content} />}
          {content && view === 'projects' && <ProjectManager content={content} />}
          {content && view === 'services' && <ServiceManager content={content} />}
          {content && view === 'settings' && <SettingsManager content={content} />}
          {dataView && error && (
            <div role="alert" className="rounded-lg border border-error/40 bg-paper p-6">
              <p className="font-medium">Could not load enquiries.</p>
              <button type="button" onClick={load} className="mt-3 min-h-11 rounded-md bg-obsidian px-5 text-sm font-medium text-porcelain">Try again</button>
            </div>
          )}
          {dataView && !error && !items && <p role="status" className="text-slate">Loading…</p>}

          {current?.soon && (
            <div className="rounded-lg border border-dashed border-obsidian/25 p-8">
              <h1 className="text-2xl font-semibold">{current.label}</h1>
              <p className="mt-2 max-w-lg text-slate">Managing {current.label.toLowerCase()} from the dashboard is built in the next stage. It is not available yet.</p>
            </div>
          )}

          {!error && items && view === 'overview' && (
            <>
              <h1 className="text-3xl font-semibold">Overview</h1>
              <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
                <StatCard label="Total enquiries" value={counts.all} />
                <StatCard label="New" value={counts.new} highlight={counts.new > 0} />
                <StatCard label="In progress" value={counts.in_progress} />
                <StatCard label="Quoted" value={counts.quoted} />
                <StatCard label="Won" value={counts.won} />
                <StatCard label="Resolved" value={counts.resolved} />
              </div>
              {counts2 && (
                <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <StatCard label="Projects published" value={counts2.projects} />
                  <StatCard label="Products published" value={counts2.products} />
                  <StatCard label="Draft products" value={counts2.drafts} />
                </div>
              )}
              <h2 className="mt-10 text-xl font-semibold">Recent enquiries</h2>
              {items.length === 0 ? (
                <p className="mt-4 text-slate">No enquiries yet. New quotation requests from the website appear here.</p>
              ) : (
                <ul className="mt-4 overflow-hidden rounded-lg border border-obsidian/10 bg-paper">
                  {items.slice(0, 5).map((item) => <EnquiryRow key={item.id} item={item} onOpen={open} />)}
                </ul>
              )}
            </>
          )}

          {!error && items && view === 'enquiries' && (
            <>
              <h1 className="text-3xl font-semibold">Enquiries</h1>
              <div className={selected ? 'hidden lg:block' : ''}>
                <div className="relative mt-6">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
                  <input
                    type="search"
                    aria-label="Search enquiries"
                    placeholder="Search name, email, organisation or message"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="min-h-12 w-full rounded-md border border-obsidian/25 bg-paper pl-11 pr-4 text-base hover:border-obsidian/50 focus:border-electric"
                  />
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    disabled={visible.length === 0}
                    onClick={() => downloadCsv(visible, STATUSES)}
                    className="min-h-11 rounded-md border border-obsidian/25 px-4 text-sm font-medium hover:border-obsidian hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Export {visible.length} to CSV
                  </button>
                </div>
                <div role="group" aria-label="Filter by status" className="mt-3 flex flex-wrap gap-2">
                  {[{ id: 'all', label: 'All' }, ...STATUSES].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={filter === s.id}
                      onClick={() => setFilter(s.id)}
                      className={`min-h-11 rounded-md border px-4 text-sm font-medium transition-colors ${filter === s.id ? 'border-obsidian bg-obsidian text-porcelain' : 'border-obsidian/25 hover:border-obsidian'}`}
                    >
                      {s.label} <span className="opacity-60">{counts[s.id]}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
                <div className={selected ? 'hidden lg:block' : ''}>
                  {visible.length === 0 ? (
                    <p className="rounded-lg border border-obsidian/10 bg-paper p-6 text-slate">
                      {items.length === 0 ? 'No enquiries yet.' : 'No enquiries match your search or filter.'}
                    </p>
                  ) : (
                    <ul className="overflow-hidden rounded-lg border border-obsidian/10 bg-paper">
                      {visible.map((item) => <EnquiryRow key={item.id} item={item} onOpen={setSelectedId} active={item.id === selectedId} />)}
                    </ul>
                  )}
                </div>
                {selected ? (
                  <Detail item={selected} adapter={adapter} onChange={replace} onBack={() => setSelectedId(null)} onDeleted={(id) => { setItems((cur) => cur.filter((i) => i.id !== id)); setSelectedId(null) }} />
                ) : (
                  <p className="hidden rounded-lg border border-dashed border-obsidian/25 p-6 text-slate lg:block">Select an enquiry to read it, change its status or add notes.</p>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
