// Spreadsheet export of enquiries.
const COLUMNS = [
  ['Reference', (e) => e.reference],
  ['Received', (e) => e.created_at],
  ['Name', (e) => e.name],
  ['Email', (e) => e.email],
  ['Phone', (e) => e.phone],
  ['Organisation', (e) => e.organization],
  ['Interested in', (e) => e.interest],
  ['Timeline', (e) => e.timeline],
  ['Budget', (e) => e.budget],
  ['Status', (e, statuses) => statuses.find((s) => s.id === e.status)?.label ?? e.status],
  ['Message', (e) => e.message],
  ['Internal notes', (e) => e.internal_notes],
]

// Quotes every cell, and neutralises values that spreadsheet apps would run as formulas
// (visitors control these fields, so "=HYPERLINK(...)" must not execute when opened in Excel or Sheets).
export function csvCell(value) {
  let text = value == null ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export function toCsv(rows, statuses) {
  const header = COLUMNS.map(([name]) => csvCell(name)).join(',')
  const body = rows.map((row) => COLUMNS.map(([, get]) => csvCell(get(row, statuses))).join(','))
  return `\uFEFF${[header, ...body].join('\r\n')}\r\n` // BOM so Excel reads accents and symbols correctly
}

export function downloadCsv(rows, statuses) {
  const blob = new Blob([toCsv(rows, statuses)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `arclume-enquiries-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
