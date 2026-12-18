// Product status. Colours reuse the site's existing tokens; the text always names the status,
// so colour is never the only signal.
const styles = {
  Available: 'border-success/30 bg-success/5 text-success',
  'In Development': 'border-electric/30 bg-pale text-electric',
  'Coming Soon': 'border-obsidian/20 text-slate',
  'Live website': 'border-success/30 bg-success/5 text-success',
  'Portfolio demo': 'border-electric/30 bg-pale text-electric',
  Concept: 'border-obsidian/20 text-slate',
}

export default function StatusBadge({ status, className = '' }) {
  return (
    <span
      className={`label-mono inline-flex w-fit items-center rounded-md border px-2.5 py-1 ${styles[status] ?? styles['Coming Soon']} ${className}`}
    >
      {status}
    </span>
  )
}
