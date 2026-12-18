import { useEffect, useState } from 'react'
import { projectTypeNotes } from '../data/projects.js'
import { slugify } from './ProductManager.jsx'
import { Badge, Button, Check, DeleteControl, FieldRow, inputClass, useAsyncList } from './ui.jsx'

const lines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)
const isHttps = (v) => /^https:\/\/\S+$/.test(v.trim())

export function validateProject(f) {
  const errors = {}
  if (f.title.trim().length < 2) errors.title = 'Enter the project title.'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug) || f.slug.length > 60) errors.slug = 'Use lowercase letters, numbers and single hyphens only.'
  if (f.category.trim().length < 2) errors.category = 'Enter a category.'
  if (f.description.trim().length < 10) errors.description = 'Write a description of at least 10 characters.'
  if (!isHttps(f.url)) errors.url = 'Enter the live site address, starting with https://'
  if (f.source_url.trim() && !isHttps(f.source_url)) errors.source_url = 'The address must start with https://'
  if (!!f.alt_url.trim() !== !!f.alt_label.trim()) errors.alt_url = 'Fill in both the second link address and its label, or leave both empty.'
  else if (f.alt_url.trim() && !isHttps(f.alt_url)) errors.alt_url = 'The address must start with https://'
  return errors
}

const toForm = (p) => ({
  id: p.id, slug: p.slug ?? '', slugTouched: !!p.id, title: p.title ?? '', category: p.category ?? '', type: p.type ?? 'Concept',
  description: p.description ?? '', highlights: (p.highlights ?? []).join('\n'), challenge: p.challenge ?? '', solution: p.solution ?? '',
  technologies: (p.technologies ?? []).join('\n'), url: p.url ?? '', alt_url: p.alt_url ?? '', alt_label: p.alt_label ?? '',
  source_url: p.source_url ?? '', image_url: p.image_url ?? '', palette: p.palette ?? null, featured: p.featured ?? false, published: p.published ?? false,
})

function Editor({ initial, content, onSave, onCancel, onDelete }) {
  const [form, setForm] = useState(toForm(initial))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState({ kind: '', text: '' })
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const text = (id, key, extra = {}) => <input id={id} value={form[key]} onChange={(e) => set(key)(e.target.value)} aria-invalid={!!errors[key]} className={`${inputClass} min-h-12`} {...extra} />
  const area = (id, key, rows = 3) => <textarea id={id} rows={rows} value={form[key]} onChange={(e) => set(key)(e.target.value)} className={inputClass} />

  const upload = async (file) => {
    if (!file) return
    setMessage({ kind: 'info', text: 'Uploading image…' })
    try {
      set('image_url')(await content.uploadProjectImage(file))
      setMessage({ kind: 'info', text: 'Image uploaded. Save the project to keep it.' })
    } catch (error) {
      setMessage({ kind: 'error', text: error.message || 'Could not upload the image.' })
    }
  }

  const submit = async () => {
    const found = validateProject(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    setMessage({ kind: '', text: '' })
    const row = {
      ...(form.id ? { id: form.id } : {}), slug: form.slug, title: form.title.trim(), category: form.category.trim(), type: form.type,
      description: form.description.trim(), highlights: lines(form.highlights), challenge: form.challenge.trim() || null, solution: form.solution.trim() || null,
      technologies: lines(form.technologies), url: form.url.trim(), alt_url: form.alt_url.trim() || null, alt_label: form.alt_label.trim() || null,
      source_url: form.source_url.trim() || null, image_url: form.image_url || null, palette: form.palette, featured: form.featured, published: form.published,
    }
    try {
      await onSave(row)
    } catch (error) {
      setMessage({ kind: 'error', text: error?.code === '23505' ? 'That address (slug) is already used by another project.' : 'Could not save. Please try again.' })
      setBusy(false)
    }
  }

  return (
    <div className="rounded-lg border border-obsidian/10 bg-paper p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{initial.id ? 'Edit project' : 'New project'}</h2>
      <p className="mt-1 text-sm text-slate">Do not invent clients, results, statistics or testimonials. Challenge, solution and technologies stay hidden until you fill them in.</p>
      <div className="mt-5 grid gap-5">
        <FieldRow id="pr-title" label="Title" error={errors.title}>
          <input id="pr-title" value={form.title} aria-invalid={!!errors.title} className={`${inputClass} min-h-12`}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value, slug: f.slugTouched ? f.slug : slugify(e.target.value) }))} />
        </FieldRow>
        <FieldRow id="pr-slug" label="Web address" hint={`/work/${form.slug || 'your-project'}`} error={errors.slug}>
          <input id="pr-slug" value={form.slug} aria-invalid={!!errors.slug} className={`${inputClass} min-h-12`} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value, slugTouched: true }))} />
        </FieldRow>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldRow id="pr-category" label="Industry or category" error={errors.category}>{text('pr-category', 'category')}</FieldRow>
          <FieldRow id="pr-type" label="Project type" hint={projectTypeNotes[form.type]}>
            <select id="pr-type" value={form.type} onChange={(e) => set('type')(e.target.value)} className={`${inputClass} min-h-12`}>
              {Object.keys(projectTypeNotes).map((t) => <option key={t}>{t}</option>)}
            </select>
          </FieldRow>
        </div>
        <FieldRow id="pr-description" label="Overview" error={errors.description}>{area('pr-description', 'description', 4)}</FieldRow>
        <FieldRow id="pr-highlights" label="What the project includes (one per line)">{area('pr-highlights', 'highlights', 4)}</FieldRow>
        <FieldRow id="pr-challenge" label="The challenge (optional)">{area('pr-challenge', 'challenge')}</FieldRow>
        <FieldRow id="pr-solution" label="The solution (optional)">{area('pr-solution', 'solution')}</FieldRow>
        <FieldRow id="pr-tech" label="Technologies used (one per line, optional)">{area('pr-tech', 'technologies')}</FieldRow>
        <FieldRow id="pr-url" label="Live site address" error={errors.url}>{text('pr-url', 'url', { placeholder: 'https://' })}</FieldRow>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldRow id="pr-alt-url" label="Second link (optional)" error={errors.alt_url}>{text('pr-alt-url', 'alt_url', { placeholder: 'https://' })}</FieldRow>
          <FieldRow id="pr-alt-label" label="Second link label">{text('pr-alt-label', 'alt_label')}</FieldRow>
        </div>
        <FieldRow id="pr-source" label="Source code address (optional)" error={errors.source_url}>{text('pr-source', 'source_url', { placeholder: 'https://' })}</FieldRow>
        <div>
          <p className="label-mono text-slate">Screenshot (optional)</p>
          {form.image_url && <img src={form.image_url} alt="Project screenshot preview" className="mt-2 max-h-40 rounded-md border border-obsidian/10" />}
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <label htmlFor="pr-image" className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-obsidian/25 px-4 text-sm font-medium hover:border-obsidian">Choose image</label>
            <input id="pr-image" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
            {form.image_url && <Button variant="quiet" onClick={() => set('image_url')('')}>Remove image</Button>}
          </div>
          <p className="mt-1 text-sm text-slate">JPEG, PNG or WebP, up to 2 MB.</p>
        </div>
        <Check id="pr-featured" checked={form.featured} onChange={set('featured')} label="Show on the home page" hint="Featured projects appear in the home page's selected work." />
        <Check id="pr-published" checked={form.published} onChange={set('published')} label="Published" hint="Drafts are visible only here." />
      </div>
      <p role="alert" className="mt-4 min-h-5 text-sm text-error">{message.kind === 'error' ? message.text : ''}</p>
      <p role="status" className="min-h-5 text-sm text-slate">{message.kind === 'info' ? message.text : ''}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <Button onClick={submit} disabled={busy}>{busy ? 'Saving…' : 'Save project'}</Button>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        </div>
        {initial.id && <DeleteControl what="project" onConfirm={onDelete} />}
      </div>
    </div>
  )
}

export default function ProjectManager({ content }) {
  const [{ items, error }, setState, load] = useAsyncList(content.listProjects)
  const [editing, setEditing] = useState(null)
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (row) => {
    const saved = await content.saveProject(row.id ? row : { ...row, position: items.length })
    setState({ items: items.some((i) => i.id === saved.id) ? items.map((i) => (i.id === saved.id ? saved : i)) : [...items, saved], error: false })
    setEditing(null)
  }
  const remove = async (id) => {
    await content.deleteProject(id)
    setState({ items: items.filter((i) => i.id !== id), error: false })
    setEditing(null)
  }

  if (error) return <div role="alert" className="rounded-lg border border-error/40 bg-paper p-6"><p className="font-medium">Could not load projects.</p><div className="mt-3"><Button onClick={load}>Try again</Button></div></div>
  if (!items) return <p role="status" className="text-slate">Loading…</p>
  if (editing) return <Editor initial={editing} content={content} onSave={save} onCancel={() => setEditing(null)} onDelete={() => remove(editing.id)} />

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Projects</h1>
        <Button onClick={() => setEditing({})}>Add project</Button>
      </div>
      <p className="mt-2 text-slate">{items.filter((i) => i.published).length} published, {items.filter((i) => !i.published).length} draft.</p>
      <ul className="mt-6 overflow-hidden rounded-lg border border-obsidian/10 bg-paper">
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => setEditing(item)} className="flex min-h-16 w-full flex-wrap items-center gap-3 border-b border-obsidian/10 px-4 py-3 text-left hover:bg-pale/60">
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{item.title}</span><span className="block truncate text-sm text-slate">{item.category}</span></span>
              <Badge>{item.type}</Badge>
              {item.featured && <Badge>Home page</Badge>}
              <Badge tone={item.published ? 'live' : 'draft'}>{item.published ? 'Published' : 'Draft'}</Badge>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
