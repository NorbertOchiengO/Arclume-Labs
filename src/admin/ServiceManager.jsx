import { useEffect, useState } from 'react'
import { Badge, Button, Check, FieldRow, inputClass, useAsyncList } from './ui.jsx'

const lines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)

function Editor({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({ description: initial.description, serves: initial.serves ?? '', capabilities: (initial.capabilities ?? []).join('\n'), visible: initial.visible })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const submit = async () => {
    const found = {}
    if (form.description.trim().length < 10) found.description = 'Write a description of at least 10 characters.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    setFailed(false)
    try {
      await onSave({ id: initial.id, description: form.description.trim(), serves: form.serves.trim() || null, capabilities: lines(form.capabilities), visible: form.visible })
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <div className="rounded-lg border border-obsidian/10 bg-paper p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{initial.title}</h2>
      <p className="mt-1 text-sm text-slate">The five service categories are fixed. You can change the wording and whether each one is shown.</p>
      <div className="mt-5 grid gap-5">
        <FieldRow id="sv-description" label="What it includes (description)" hint="Focus on business value rather than technical jargon." error={errors.description}>
          <textarea id="sv-description" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} aria-invalid={!!errors.description} className={inputClass} />
        </FieldRow>
        <FieldRow id="sv-serves" label="Suited to (the type of business it serves)">
          <input id="sv-serves" value={form.serves} onChange={(e) => setForm({ ...form, serves: e.target.value })} className={`${inputClass} min-h-12`} />
        </FieldRow>
        <FieldRow id="sv-capabilities" label="Features (one per line)">
          <textarea id="sv-capabilities" rows={6} value={form.capabilities} onChange={(e) => setForm({ ...form, capabilities: e.target.value })} className={inputClass} />
        </FieldRow>
        <Check id="sv-visible" checked={form.visible} onChange={(v) => setForm({ ...form, visible: v })} label="Shown on the website" hint="Hidden services disappear from the Services section, the footer and the contact form." />
      </div>
      <p role="alert" className="mt-4 min-h-5 text-sm text-error">{failed && 'Could not save. Please try again.'}</p>
      <div className="mt-2 flex gap-3">
        <Button onClick={submit} disabled={busy}>{busy ? 'Saving…' : 'Save service'}</Button>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  )
}

export default function ServiceManager({ content }) {
  const [{ items, error }, setState, load] = useAsyncList(content.listServices)
  const [editing, setEditing] = useState(null)
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (row) => {
    const saved = await content.saveService(row)
    setState({ items: items.map((i) => (i.id === saved.id ? saved : i)), error: false })
    setEditing(null)
  }

  if (error) return <div role="alert" className="rounded-lg border border-error/40 bg-paper p-6"><p className="font-medium">Could not load services.</p><div className="mt-3"><Button onClick={load}>Try again</Button></div></div>
  if (!items) return <p role="status" className="text-slate">Loading…</p>
  if (editing) return <Editor initial={editing} onSave={save} onCancel={() => setEditing(null)} />

  return (
    <>
      <h1 className="text-3xl font-semibold">Services</h1>
      <p className="mt-2 text-slate">Edit the wording and visibility of each service. Changes appear on the website straight away.</p>
      <ul className="mt-6 overflow-hidden rounded-lg border border-obsidian/10 bg-paper">
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => setEditing(item)} className="flex min-h-16 w-full flex-wrap items-center gap-3 border-b border-obsidian/10 px-4 py-3 text-left hover:bg-pale/60">
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{item.number} {item.title}</span><span className="block truncate text-sm text-slate">{item.description}</span></span>
              <Badge tone={item.visible ? 'live' : 'draft'}>{item.visible ? 'Shown' : 'Hidden'}</Badge>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
