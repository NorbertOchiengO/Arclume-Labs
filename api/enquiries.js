// POST /api/enquiries: validates an enquiry, stores it in Supabase, and emails the studio and the visitor.
// Runs on the server only. Secrets come from environment variables and never reach the browser.
import { createHash } from 'node:crypto'

const MAX_PER_HOUR = 5
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_PATTERN = /^\+?[\d\s().-]{7,20}$/

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

export function validate(body) {
  const data = {
    name: clean(body.name, 120),
    email: clean(body.email, 254),
    organization: clean(body.organization, 160),
    phone: clean(body.phone, 30),
    interest: clean(body.service, 160),
    budget: clean(body.budget, 80),
    timeline: clean(body.timeline, 80),
    message: clean(body.message, 4000),
  }
  const errors = {}
  if (data.name.length < 2) errors.name = 'Enter your name.'
  if (!EMAIL_PATTERN.test(data.email)) errors.email = 'Enter a valid email address.'
  if (data.phone && !PHONE_PATTERN.test(data.phone)) errors.phone = 'Enter a valid phone number.'
  if (!data.interest) errors.service = 'Choose a service or product.'
  if (data.message.length < 20) errors.message = 'Message must be at least 20 characters.'
  return { data, errors }
}

function sameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true // non-browser callers carry no Origin; they still face validation and rate limits
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

async function sendEmail(env, message) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.ENQUIRY_FROM_EMAIL, ...message }),
  })
  if (!response.ok) throw new Error(`Resend responded with ${response.status}`)
}

export default async function handler(req, res, env = process.env) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).setHeader('Allow', 'POST').json({ error: 'method_not_allowed' })
  if (!sameOrigin(req)) return res.status(403).json({ error: 'forbidden' })

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = env
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'not_configured' })

  const body = req.body && typeof req.body === 'object' ? req.body : {}
  if (body.website) return res.status(200).json({ ok: true }) // honeypot: bots fill it, people never see it

  const { data, errors } = validate(body)
  if (Object.keys(errors).length > 0) return res.status(400).json({ error: 'invalid', fields: errors })

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  const ipHash = createHash('sha256').update(`${env.ENQUIRY_HASH_SALT || ''}|${ip}`).digest('hex')
  const rest = (path, init = {}) =>
    fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        ...init.headers,
      },
    })

  try {
    const since = new Date(Date.now() - 3600_000).toISOString()
    const recent = await rest(`enquiries?select=id&ip_hash=eq.${ipHash}&created_at=gte.${since}`, {
      headers: { Prefer: 'count=exact', Range: '0-0' },
    })
    const total = Number((recent.headers.get('content-range') || '').split('/')[1])
    if (recent.ok && total >= MAX_PER_HOUR) return res.status(429).json({ error: 'rate_limited' })

    const saved = await rest('enquiries', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ ...data, ip_hash: ipHash }),
    })
    if (!saved.ok) throw new Error(`Supabase insert responded with ${saved.status}`)
    const [row] = await saved.json()

    // The enquiry is already stored. An email problem must not lose it or fail the visitor's request.
    if (env.RESEND_API_KEY && env.ENQUIRY_FROM_EMAIL) {
      try {
        const notify = env.ENQUIRY_NOTIFY_EMAIL || 'info@arclumelab.co.ke'
        await sendEmail(env, {
          to: [notify],
          reply_to: data.email,
          subject: `New enquiry: ${data.interest}`,
          text: [
            `Name: ${data.name}`,
            `Email: ${data.email}`,
            data.organization ? `Organisation: ${data.organization}` : null,
            data.phone ? `Phone: ${data.phone}` : null,
            `Interest: ${data.interest}`,
            data.budget ? `Budget: ${data.budget}` : null,
            data.timeline ? `Timeline: ${data.timeline}` : null,
            `Reference: ${row.reference}`,
          ]
            .filter(Boolean)
            .concat(['', data.message])
            .join('\n'),
        })
        await sendEmail(env, {
          to: [data.email],
          reply_to: notify,
          subject: `We received your enquiry (${row.reference})`,
          text: `Hello ${data.name},\n\nThank you for contacting ARCLUME LABS. We have received your enquiry about "${data.interest}" and will reply to this email address.\n\nYour reference is ${row.reference}. Please quote it if you contact us about this enquiry.\n\nARCLUME LABS\nWhere Ideas Become Infrastructure.`,
        })
        await rest(`enquiries?id=eq.${row.id}`, { method: 'PATCH', body: JSON.stringify({ notification_sent: true }) })
      } catch (error) {
        console.error('Enquiry stored but email failed:', error.message)
      }
    }
    return res.status(200).json({ ok: true, reference: row.reference })
  } catch (error) {
    console.error('Enquiry failed:', error.message)
    return res.status(500).json({ error: 'server_error' })
  }
}
