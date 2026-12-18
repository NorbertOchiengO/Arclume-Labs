import { useEffect, useState } from 'react'
import { PRODUCT_STATUSES } from '../data/products.js'
import { Badge, Button, Check, DeleteControl, FieldRow, inputClass, useAsyncList } from './ui.jsx'

const lines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)
export const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)

// "Label: value" per line -> [{ label, value }]; returns null if a line has no colon.
export function parseTechnical(text) {
  const rows = []
  for (const line of lines(text)) {
    const at = line.indexOf(':')
    if (at < 1 || !line.slice(at + 1).trim()) return null
    rows.push({ label: line.slice(0, at).trim(), value: line.slice(at + 1).trim() })
  }
  return rows
}

export function validateProduct(f) {
  const errors = {}
  if (f.name.trim().length < 2) errors.name = 'Enter the product name.'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug) || f.slug.length > 60) errors.slug = 'Use lowercase letters, numbers and single hyphens only.'
  if (f.category.trim().length < 2) errors.category = 'Enter a category.'
  if (f.overview.trim().length < 10) errors.overview = 'Write an overview of at least 10 characters.'
  if (parseTechnical(f.technical) === null) errors.technical = 'Write each line as "Label: value".'
  return errors
}

const toForm = (p) => ({
  id: p.id, slug: p.slug ?? '', slugTouched: !!p.id, name: p.name ?? '', category: p.category ?? '', status: p.status ?? 'Coming Soon',
  tagline: p.tagline ?? '', overview: p.overview ?? '', problem: p.problem ?? '', audience: (p.audience ?? []).join('\n'),
  industries: (p.industries ?? []).join('\n'), features: (p.features ?? []).join('\n'),
  technical: (p.technical ?? []).map((r) => `${r.label}: ${r.value}`).join('\n'), pricing: p.pricing ?? '',
  image_url: p.image_url ?? '', related: p.related ?? [], published: p.published ?? false,
})

function Editor({ initial, others, content, onSave, onCancel, onDelete }) {
  const [form, setForm] = useState(toForm(initial))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const input = (id, key, extra = {}) => (
    <input id={id} value={form[key]} onChange={(e) => set(key)(e.target.value)} aria-invalid={!!errors[key]} className={`${inputClass} min-h-12`} {...extra} />
  )
  const area = (id, key, rows = 3) => <textarea id={id} rows={rows} value={form[key]} onChange={(e) => set(key)(e.target.value)} aria-invalid={!!errors[key]} className={inputClass} />

  const upload = async (file) => {
    if (!file) return
    setMessage('Uploading image…')
    try {
      set('image_url')(await content.uploadProductImage(file))
      setMessage('Image uploaded. Save the product to keep it.')
    } catch (error) {
      setMessage(error.message || 'Could not upload the image.')
    }
  }

  const submit = async () => {
    const found = validateProduct(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    setMessage('')
    const row = {
      ...(form.id ? { id: form.id } : {}), slug: form.slug, name: form.name.trim(), category: form.category.trim(), status: form.status,
      tagline: form.tagline.trim() || null, overview: form.overview.trim(), problem: form.problem.trim() || null,
      audience: lines(form.audience), industries: lines(form.industries), features: lines(form.features),
      technical: parseTechnical(form.technical), pricing: form.pricing.trim() || null, image_url: form.image_url || null,
      related: form.related, published: form.published,
    }
    try {
      await onSave(row)
    } catch (error) {
      setMessage(error?.code === '23505' ? 'That address (slug) is already used by another product.' : 'Could not save. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div className="rounded-lg border border-obsidian/10 bg-paper p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{initial.id ? 'Edit product' : 'New product'}</h2>
      <p className="mt-1 text-sm text-slate">Only add facts that are true. Leave a field empty and its section stays off the product page.</p>
      <div className="mt-5 grid gap-5">
        <FieldRow id="p-name" label="Name" error={errors.name}>
          <input id="p-name" value={form.name} aria-invalid={!!errors.name} className={`${inputClass} min-h-12`}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: f.slugTouched ? f.slug : slugify(e.target.value) }))} />
        </FieldRow>
        <FieldRow id="p-slug" label="Web address" hint={`/products/${form.slug || 'your-product'}`} error={errors.slug}>
          <input id="p-slug" value={form.slug} aria-invalid={!!errors.slug} className={`${inputClass} min-h-12`} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value, slugTouched: true }))} />
        </FieldRow>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldRow id="p-category" label="Category" error={errors.category}>{input('p-category', 'category')}</FieldRow>
          <FieldRow id="p-status" label="Status">
            <select id="p-status" value={form.status} onChange={(e) => set('status')(e.target.value)} className={`${inputClass} min-h-12`}>
              {PRODUCT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </FieldRow>
        </div>
        <FieldRow id="p-tagline" label="Tagline (optional)">{input('p-tagline', 'tagline')}</FieldRow>
        <FieldRow id="p-overview" label="Overview" error={errors.overview}>{area('p-overview', 'overview', 4)}</FieldRow>
        <FieldRow id="p-problem" label="The problem it solves (optional)">{area('p-problem', 'problem')}</FieldRow>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldRow id="p-audience" label="Target users (one per line)">{area('p-audience', 'audience')}</FieldRow>
          <FieldRow id="p-industries" label="Industries (one per line)">{area('p-industries', 'industries')}</FieldRow>
        </div>
        <FieldRow id="p-features" label="Features (one per line)">{area('p-features', 'features', 4)}</FieldRow>
        <FieldRow id="p-technical" label="Technical information (optional)" hint='One per line, as "Label: value".' error={errors.technical}>{area('p-technical', 'technical')}</FieldRow>
        <FieldRow id="p-pricing" label="Pricing (optional)" hint="Only enter pricing that is confirmed.">{input('p-pricing', 'pricing')}</FieldRow>
        <div>
          <p className="label-mono text-slate">Image (optional)</p>
          {form.image_url && <img src={form.image_url} alt="Product preview" className="mt-2 max-h-40 rounded-md border border-obsidian/10" />}
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <label htmlFor="p-image" className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-obsidian/25 px-4 text-sm font-medium hover:border-obsidian">Choose image</label>
            <input id="p-image" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
            {form.image_url && <Button variant="quiet" onClick={() => set('image_url')('')}>Remove image</Button>}
          </div>
          <p className="mt-1 text-sm text-slate">JPEG, PNG or WebP, up to 2 MB.</p>
        </div>
        {others.length > 0 && (
          <fieldset>
            <legend className="label-mono text-slate">Related products</legend>
            {others.map((o) => (
              <Check key={o.slug} id={`rel-${o.slug}`} label={o.name} checked={form.related.includes(o.slug)}
                onChange={(on) => set('related')(on ? [...form.related, o.slug] : form.related.filter((s) => s !== o.slug))} />
            ))}
          </fieldset>
        )}
        <Check id="p-published" checked={form.published} onChange={set('published')} label="Published" hint="Drafts are visible only here. Published products appear on the website." />
      </div>
      <p role="alert" className="mt-4 min-h-5 text-sm text-error">{message && !message.startsWith('Image') && !message.startsWith('Uploading') ? message : ''}</p>
      <p role="status" className="min-h-5 text-sm text-slate">{message.startsWith('Image') || message.startsWith('Uploading') ? message : ''}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <Button onClick={submit} disabled={busy}>{busy ? 'Saving…' : 'Save product'}</Button>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        </div>
        {initial.id && <DeleteControl what="product" onConfirm={onDelete} />}
      </div>
    </div>
  )
}

export default function ProductManager({ content }) {
  const [{ items, error }, setState, load] = useAsyncList(content.listProducts)
  const [editing, setEditing] = useState(null)
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (row) => {
    const saved = await content.saveProduct(row.id ? row : { ...row, position: items.length })
    setState({ items: items.some((i) => i.id === saved.id) ? items.map((i) => (i.id === saved.id ? saved : i)) : [...items, saved], error: false })
    setEditing(null)
  }
  const remove = async (id) => {
    await content.deleteProduct(id)
    setState({ items: items.filter((i) => i.id !== id), error: false })
    setEditing(null)
  }

  if (error) return <div role="alert" className="rounded-lg border border-error/40 bg-paper p-6"><p className="font-medium">Could not load products.</p><div className="mt-3"><Button onClick={load}>Try again</Button></div></div>
  if (!items) return <p role="status" className="text-slate">Loading…</p>
  if (editing) return <Editor initial={editing} others={items.filter((i) => i.id !== editing.id)} content={content} onSave={save} onCancel={() => setEditing(null)} onDelete={() => remove(editing.id)} />

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Products</h1>
        <Button onClick={() => setEditing({})}>Add product</Button>
      </div>
      <p className="mt-2 text-slate">{items.filter((i) => i.published).length} published, {items.filter((i) => !i.published).length} draft.</p>
      {items.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-obsidian/25 p-6 text-slate">No products yet. Add your first product when you have real details to share. Nothing appears on the website until you publish it.</p>
      ) : (
        <ul className="mt-6 overflow-hidden rounded-lg border border-obsidian/10 bg-paper">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => setEditing(item)} className="flex min-h-16 w-full flex-wrap items-center gap-3 border-b border-obsidian/10 px-4 py-3 text-left hover:bg-pale/60">
                <span className="min-w-0 flex-1"><span className="block truncate font-medium">{item.name}</span><span className="block truncate text-sm text-slate">{item.category}</span></span>
                <Badge>{item.status}</Badge>
                <Badge tone={item.published ? 'live' : 'draft'}>{item.published ? 'Published' : 'Draft'}</Badge>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
