import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { faqCategories } from '../data/faqs.js'
import { Badge, Button, Check, DeleteControl, FieldRow, inputClass, useAsyncList } from './ui.jsx'

const BLANK = { category: 'general', question: '', answer: '', link_label: '', link_to: '', published: true }

export function validateFaq(f) {
  const errors = {}
  if (f.question.trim().length < 5) errors.question = 'Enter the question (at least 5 characters).'
  if (!f.answer.trim()) errors.answer = 'Enter the answer.'
  if (!!f.link_label.trim() !== !!f.link_to.trim()) errors.link_to = 'Fill in both the link text and the link address, or leave both empty.'
  else if (f.link_to.trim() && !/^(\/|https:\/\/)/.test(f.link_to.trim())) errors.link_to = 'The address must start with / (a page on this site) or https://.'
  return errors
}

function Editor({ initial, onSave, onCancel, onDelete }) {
  const [form, setForm] = useState({ ...BLANK, ...initial, link_label: initial.link_label ?? '', link_to: initial.link_to ?? '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))

  const submit = async () => {
    const found = validateFaq(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    setFailed(false)
    try {
      await onSave({ ...form, question: form.question.trim(), answer: form.answer.trim(), link_label: form.link_label.trim() || null, link_to: form.link_to.trim() || null })
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <div className="rounded-lg border border-obsidian/10 bg-paper p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{initial.id ? 'Edit question' : 'New question'}</h2>
      <div className="mt-5 grid gap-5">
        <FieldRow id="faq-category" label="Category">
          <select id="faq-category" value={form.category} onChange={(e) => set('category')(e.target.value)} className={`${inputClass} min-h-12 sm:w-72`}>
            {faqCategories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </FieldRow>
        <FieldRow id="faq-question" label="Question" error={errors.question}>
          <input id="faq-question" value={form.question} onChange={(e) => set('question')(e.target.value)} aria-invalid={!!errors.question} className={`${inputClass} min-h-12`} />
        </FieldRow>
        <FieldRow id="faq-answer" label="Answer" hint="Leave a blank line to start a new paragraph. Do not state prices, response times, warranties or uptime." error={errors.answer}>
          <textarea id="faq-answer" rows={6} value={form.answer} onChange={(e) => set('answer')(e.target.value)} aria-invalid={!!errors.answer} className={inputClass} />
        </FieldRow>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldRow id="faq-link-label" label="Link text (optional)">
            <input id="faq-link-label" value={form.link_label} onChange={(e) => set('link_label')(e.target.value)} className={`${inputClass} min-h-12`} />
          </FieldRow>
          <FieldRow id="faq-link-to" label="Link address (optional)" hint="For example /work or /#contact" error={errors.link_to}>
            <input id="faq-link-to" value={form.link_to} onChange={(e) => set('link_to')(e.target.value)} aria-invalid={!!errors.link_to} className={`${inputClass} min-h-12`} />
          </FieldRow>
        </div>
        <Check id="faq-published" checked={form.published} onChange={set('published')} label="Published" hint="Unpublished questions stay hidden from the website." />
      </div>
      <p role="alert" className="mt-4 min-h-5 text-sm text-error">{failed && 'Could not save. Please try again.'}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <Button onClick={submit} disabled={busy}>{busy ? 'Saving…' : 'Save question'}</Button>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        </div>
        {initial.id && <DeleteControl what="question" onConfirm={onDelete} />}
      </div>
    </div>
  )
}

export default function FaqManager({ content }) {
  const [{ items, error }, setState, load] = useAsyncList(content.listFaqs)
  const [editing, setEditing] = useState(null)
  const [moveError, setMoveError] = useState(false)
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const replace = (row) => setState({ items: items.some((i) => i.id === row.id) ? items.map((i) => (i.id === row.id ? row : i)) : [...items, row], error: false })
  const inCategory = (id) => items.filter((i) => i.category === id).sort((a, b) => a.position - b.position)

  const save = async (row) => {
    const isNew = !row.id
    const payload = isNew ? { ...row, position: inCategory(row.category).length } : row
    replace(await content.saveFaq(payload))
    setEditing(null)
  }
  const remove = async (id) => {
    await content.deleteFaq(id)
    setState({ items: items.filter((i) => i.id !== id), error: false })
    setEditing(null)
  }
  const move = async (category, index, delta) => {
    const list = inCategory(category)
    const target = index + delta
    if (target < 0 || target >= list.length) return
    setMoveError(false)
    const reordered = [...list]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]
    try {
      const saved = []
      for (const [position, row] of reordered.entries()) if (row.position !== position) saved.push(await content.saveFaq({ ...row, position }))
      setState({ items: items.map((i) => saved.find((s) => s.id === i.id) ?? i), error: false })
    } catch {
      setMoveError(true)
      load()
    }
  }

  if (error) return <div role="alert" className="rounded-lg border border-error/40 bg-paper p-6"><p className="font-medium">Could not load the FAQs.</p><div className="mt-3"><Button onClick={load}>Try again</Button></div></div>
  if (!items) return <p role="status" className="text-slate">Loading…</p>
  if (editing) return <Editor initial={editing} onSave={save} onCancel={() => setEditing(null)} onDelete={() => remove(editing.id)} />

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">FAQs</h1>
        <Button onClick={() => setEditing({})}>Add question</Button>
      </div>
      <p className="mt-2 text-slate">{items.filter((i) => i.published).length} published, {items.filter((i) => !i.published).length} hidden. Changes appear on the website straight away.</p>
      <p role="alert" className="mt-2 min-h-5 text-sm text-error">{moveError && 'Could not change the order. Please try again.'}</p>
      {faqCategories.map((category) => {
        const list = inCategory(category.id)
        return (
          <section key={category.id} aria-labelledby={`faq-cat-${category.id}`} className="mt-6">
            <h2 id={`faq-cat-${category.id}`} className="text-xl font-semibold">{category.title}</h2>
            {list.length === 0 ? <p className="mt-2 text-slate">No questions in this category.</p> : (
              <ul className="mt-3 overflow-hidden rounded-lg border border-obsidian/10 bg-paper">
                {list.map((item, index) => (
                  <li key={item.id} className="flex items-center gap-2 border-b border-obsidian/10 px-3 py-2 last:border-b-0">
                    <div className="flex flex-col">
                      <button type="button" aria-label={`Move up: ${item.question}`} disabled={index === 0} onClick={() => move(category.id, index, -1)} className="flex h-8 w-8 items-center justify-center rounded hover:bg-pale disabled:opacity-25"><ArrowUp aria-hidden="true" className="h-4 w-4" /></button>
                      <button type="button" aria-label={`Move down: ${item.question}`} disabled={index === list.length - 1} onClick={() => move(category.id, index, 1)} className="flex h-8 w-8 items-center justify-center rounded hover:bg-pale disabled:opacity-25"><ArrowDown aria-hidden="true" className="h-4 w-4" /></button>
                    </div>
                    <button type="button" onClick={() => setEditing(item)} className="min-h-12 min-w-0 flex-1 px-2 text-left hover:text-electric">
                      <span className="block truncate font-medium">{item.question}</span>
                    </button>
                    <Badge tone={item.published ? 'live' : 'draft'}>{item.published ? 'Published' : 'Hidden'}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </>
  )
}
