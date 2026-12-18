import { useState } from 'react'

export const inputClass =
  'mt-2 w-full rounded-md border border-obsidian/25 bg-paper px-4 py-3 text-base hover:border-obsidian/50 focus:border-electric'

export function FieldRow({ id, label, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="label-mono text-slate">{label}</label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-slate">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-error">{error}</p>}
    </div>
  )
}

export function Check({ id, checked, onChange, label, hint }) {
  return (
    <div>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-electric" />
        <span className="font-medium">{label}</span>
      </label>
      {hint && <p className="ml-8 text-sm text-slate">{hint}</p>}
    </div>
  )
}

export function Button({ children, variant = 'primary', ...props }) {
  const styles = {
    primary: 'bg-obsidian text-porcelain hover:bg-electric disabled:opacity-40',
    secondary: 'border border-obsidian/25 hover:border-obsidian hover:bg-paper',
    danger: 'bg-error text-white',
    quiet: 'text-slate hover:text-obsidian',
  }
  return (
    <button type="button" {...props} className={`min-h-11 rounded-md px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed ${styles[variant]}`}>
      {children}
    </button>
  )
}

export function DeleteControl({ onConfirm, what }) {
  const [confirming, setConfirming] = useState(false)
  if (!confirming) return <Button variant="quiet" onClick={() => setConfirming(true)}><span className="text-error">Delete</span></Button>
  return (
    <div role="alertdialog" aria-label="Confirm delete" className="flex flex-wrap items-center gap-3">
      <span className="text-sm">Delete this {what} permanently?</span>
      <Button variant="danger" onClick={onConfirm}>Delete</Button>
      <Button variant="quiet" onClick={() => setConfirming(false)}>Cancel</Button>
    </div>
  )
}

export function Badge({ children, tone = 'plain' }) {
  const tones = { plain: 'border-obsidian/20 text-slate', live: 'border-success/30 bg-success/5 text-success', draft: 'border-obsidian/20 bg-pale text-slate' }
  return <span className={`label-mono inline-flex w-fit rounded-md border px-2 py-0.5 ${tones[tone]}`}>{children}</span>
}

export function useAsyncList(loader) {
  const [state, setState] = useState({ items: null, error: false })
  return [state, setState, async () => {
    setState({ items: null, error: false })
    try {
      setState({ items: await loader(), error: false })
    } catch {
      setState({ items: null, error: true })
    }
  }]
}
