import { useEffect, useState } from 'react'
import { phoneEntry, toIntlDigits } from '../lib/phone.js'
import { Button, FieldRow, inputClass, useAsyncList } from './ui.jsx'

const lines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function parseSocial(text) {
  const rows = []
  for (const line of lines(text)) {
    const at = line.indexOf('|')
    const label = at > 0 ? line.slice(0, at).trim() : ''
    const href = at > 0 ? line.slice(at + 1).trim() : ''
    if (!label || !/^https:\/\/\S+$/.test(href)) return null
    rows.push({ label, href })
  }
  return rows
}

export function validateSettings(f) {
  const errors = {}
  if (!EMAIL.test(f.contact_email.trim())) errors.contact_email = 'Enter a valid email address.'
  const badPhone = lines(f.phones).find((p) => !phoneEntry(p))
  if (badPhone) errors.phones = `"${badPhone}" is not a valid phone number. Use a format like 0743 999 130 or +254 743 999 130.`
  if (f.whatsapp.trim() && !toIntlDigits(f.whatsapp)) errors.whatsapp = 'Enter a valid WhatsApp number, or leave it empty to keep the default.'
  if (parseSocial(f.social) === null) errors.social = 'Write each line as "Label | https://address".'
  const limits = [['legal_name', 160], ['registration_number', 80], ['postal_address', 300], ['footer_overview', 400], ['home_meta_title', 70], ['home_meta_description', 200]]
  for (const [key, max] of limits) if (f[key].length > max) errors[key] = `Keep this to ${max} characters or fewer.`
  return errors
}

const toForm = (s) => ({
  contact_email: s.contact_email ?? '',
  phones: (s.phones ?? []).map((p) => p.display).join('\n'),
  whatsapp: s.whatsapp_display ?? '',
  legal_name: s.legal_name ?? '', registration_number: s.registration_number ?? '', postal_address: s.postal_address ?? '',
  social: (s.social_links ?? []).map((l) => `${l.label} | ${l.href}`).join('\n'),
  footer_overview: s.footer_overview ?? '', home_meta_title: s.home_meta_title ?? '', home_meta_description: s.home_meta_description ?? '',
})

export default function SettingsManager({ content }) {
  const [{ items: settings, error }, setState, load] = useAsyncList(content.getSettings)
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [state, setSaveState] = useState('idle') // idle | saving | saved | error
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (settings) setForm(toForm(settings)) }, [settings])

  if (error) return <div role="alert" className="rounded-lg border border-error/40 bg-paper p-6"><p className="font-medium">Could not load the settings.</p><div className="mt-3"><Button onClick={load}>Try again</Button></div></div>
  if (!settings || !form) return <p role="status" className="text-slate">Loading…</p>

  const set = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setSaveState('idle') }
  const input = (id, key, extra = {}) => <input id={id} value={form[key]} onChange={set(key)} aria-invalid={!!errors[key]} className={`${inputClass} min-h-12`} {...extra} />
  const area = (id, key, rows = 3) => <textarea id={id} rows={rows} value={form[key]} onChange={set(key)} aria-invalid={!!errors[key]} className={inputClass} />

  const submit = async () => {
    const found = validateSettings(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setSaveState('saving')
    try {
      const whatsappNumber = toIntlDigits(form.whatsapp)
      const saved = await content.saveSettings({
        contact_email: form.contact_email.trim(),
        phones: lines(form.phones).map(phoneEntry),
        whatsapp_display: whatsappNumber ? form.whatsapp.trim() : null,
        whatsapp_number: whatsappNumber,
        legal_name: form.legal_name.trim() || null, registration_number: form.registration_number.trim() || null, postal_address: form.postal_address.trim() || null,
        social_links: parseSocial(form.social),
        footer_overview: form.footer_overview.trim() || null, home_meta_title: form.home_meta_title.trim() || null, home_meta_description: form.home_meta_description.trim() || null,
      })
      setState({ items: saved, error: false })
      setSaveState('saved')
    } catch {
      setSaveState('error')
    }
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">Website settings</h1>
      <p className="mt-2 text-slate">Company details used across the website. Only enter information that is true and verified.</p>
      <div className="mt-6 grid gap-5 rounded-lg border border-obsidian/10 bg-paper p-5 sm:p-6">
        <FieldRow id="st-email" label="Official email" hint="FAQ answers mention the email as plain text. If you change the address, update those answers under FAQs too." error={errors.contact_email}>{input('st-email', 'contact_email', { type: 'email' })}</FieldRow>
        <FieldRow id="st-phones" label="Phone numbers (one per line)" error={errors.phones}>{area('st-phones', 'phones')}</FieldRow>
        <FieldRow id="st-whatsapp" label="WhatsApp number" hint="Powers the chat button. Leave empty to keep the default number." error={errors.whatsapp}>{input('st-whatsapp', 'whatsapp')}</FieldRow>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldRow id="st-legal" label="Registered name (optional)" hint="Shown on the legal pages only when filled in." error={errors.legal_name}>{input('st-legal', 'legal_name')}</FieldRow>
          <FieldRow id="st-reg" label="Registration number (optional)" error={errors.registration_number}>{input('st-reg', 'registration_number')}</FieldRow>
        </div>
        <FieldRow id="st-address" label="Postal address (optional)" error={errors.postal_address}>{area('st-address', 'postal_address', 2)}</FieldRow>
        <FieldRow id="st-social" label="Social media links (one per line)" hint='Write "Label | https://address". Only add accounts that really exist.' error={errors.social}>{area('st-social', 'social')}</FieldRow>
        <FieldRow id="st-footer" label="Footer company overview (optional)" hint="Replaces the short description under the logo. Up to 400 characters." error={errors.footer_overview}>{area('st-footer', 'footer_overview', 3)}</FieldRow>
        <FieldRow id="st-meta-title" label="Home page title for search results (optional)" hint="Up to 70 characters." error={errors.home_meta_title}>{input('st-meta-title', 'home_meta_title')}</FieldRow>
        <FieldRow id="st-meta-desc" label="Home page description for search results (optional)" hint="Up to 200 characters. Search engines pick up changes gradually." error={errors.home_meta_description}>{area('st-meta-desc', 'home_meta_description', 2)}</FieldRow>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={submit} disabled={state === 'saving'}>{state === 'saving' ? 'Saving…' : 'Save settings'}</Button>
          <span role="status" className="text-sm text-slate">{state === 'saved' && 'Saved. The website now shows these details.'}</span>
          <span role="alert" className="text-sm text-error">{state === 'error' && 'Could not save. Please try again.'}</span>
        </div>
      </div>
    </>
  )
}
