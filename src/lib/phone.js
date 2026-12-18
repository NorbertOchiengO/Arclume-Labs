// Turns a phone number typed the way people write it (0743 999 130, +254 743 999 130, 254743999130)
// into international digits (254743999130), or null if it cannot be read as one.
export function toIntlDigits(input) {
  const raw = String(input ?? '').trim()
  const digits = raw.replace(/\D/g, '')
  if (!digits) return null
  let intl = null
  if (raw.startsWith('+')) intl = digits
  else if (digits.startsWith('0')) intl = `254${digits.slice(1)}` // Kenya's country code
  else if (digits.startsWith('254')) intl = digits
  return intl && /^[1-9]\d{8,14}$/.test(intl) ? intl : null
}

export function phoneEntry(display) {
  const intl = toIntlDigits(display)
  return intl ? { display: String(display).trim(), tel: `+${intl}` } : null
}
