import { useEffect, useMemo, useRef, useState } from 'react'
import AdminApp from './AdminApp.jsx'
import { createSupabaseAdapter } from './supabaseAdapter.js'
import { createContentAdapter } from './contentAdapter.js'
import { supabase } from './supabase.js'
import { applyPageMeta } from '../lib/pageMeta.js'

const MIN_PASSWORD = 12
const field = 'mt-2 min-h-12 w-full rounded-md border border-obsidian/25 bg-paper px-4 text-base hover:border-obsidian/50 focus:border-electric'

function Shell({ children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-porcelain px-4 py-10 text-obsidian">
      <div className="w-full max-w-md rounded-lg border border-obsidian/10 bg-paper p-6 sm:p-8">
        <p className="label-mono text-slate">ARCLUME LABS</p>
        {children}
      </div>
    </main>
  )
}

function Login({ client }) {
  const [mode, setMode] = useState('signin') // signin | forgot | sent
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const signIn = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const { error: failure } = await client.auth.signInWithPassword({ email: email.trim(), password })
    if (failure) setError(failure.status === 429 ? 'Too many attempts. Wait a moment and try again.' : 'The email or password is incorrect.')
    setBusy(false)
  }

  const sendReset = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const { error: failure } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin` })
    setBusy(false)
    if (failure?.status === 429) return setError('Too many requests. Wait a few minutes and try again.')
    setMode('sent') // the same message whether or not the account exists, so this cannot be used to find accounts
  }

  if (mode === 'sent')
    return (
      <Shell>
        <h1 className="mt-2 text-3xl font-semibold">Check your email</h1>
        <p className="mt-3 leading-relaxed text-slate">If an admin account exists for that address, a link to set a new password has been sent. The link opens this page.</p>
        <button type="button" onClick={() => setMode('signin')} className="mt-6 min-h-12 font-medium text-electric hover:text-electric-hover">Back to sign in</button>
      </Shell>
    )

  if (mode === 'forgot')
    return (
      <Shell>
        <h1 className="mt-2 text-3xl font-semibold">Reset your password</h1>
        <form onSubmit={sendReset} className="mt-6 grid gap-5">
          <div>
            <label htmlFor="reset-email" className="label-mono text-slate">Email</label>
            <input id="reset-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          </div>
          <p role="alert" className="min-h-5 text-sm text-error">{error}</p>
          <button type="submit" disabled={busy} className="min-h-12 rounded-md bg-obsidian px-5 font-medium text-porcelain transition-colors hover:bg-electric disabled:opacity-50">
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
        <button type="button" onClick={() => { setMode('signin'); setError('') }} className="mt-4 min-h-11 text-sm font-medium text-slate hover:text-obsidian">Back to sign in</button>
      </Shell>
    )

  return (
    <Shell>
      <h1 className="mt-2 text-3xl font-semibold">Admin sign in</h1>
      <form onSubmit={signIn} className="mt-6 grid gap-5">
        <div>
          <label htmlFor="admin-email" className="label-mono text-slate">Email</label>
          <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="admin-password" className="label-mono text-slate">Password</label>
          <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
        </div>
        <p role="alert" className="min-h-5 text-sm text-error">{error}</p>
        <button type="submit" disabled={busy} className="min-h-12 rounded-md bg-obsidian px-5 font-medium text-porcelain transition-colors hover:bg-electric disabled:opacity-50">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <button type="button" onClick={() => { setMode('forgot'); setError('') }} className="mt-4 min-h-11 text-sm font-medium text-slate hover:text-obsidian">Forgot your password?</button>
    </Shell>
  )
}

// Shown after following the emailed reset link: the person is signed in only to choose a new password.
function NewPassword({ client, onDone }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (password.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters.`)
    if (password !== confirm) return setError('The two passwords do not match.')
    setBusy(true)
    setError('')
    const { error: failure } = await client.auth.updateUser({ password })
    setBusy(false)
    if (failure) return setError('Could not set the new password. The link may have expired, so request a new one.')
    onDone()
  }

  return (
    <Shell>
      <h1 className="mt-2 text-3xl font-semibold">Choose a new password</h1>
      <form onSubmit={submit} className="mt-6 grid gap-5">
        <div>
          <label htmlFor="new-password" className="label-mono text-slate">New password</label>
          <input id="new-password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
          <p className="mt-1 text-sm text-slate">At least {MIN_PASSWORD} characters. A long phrase works well.</p>
        </div>
        <div>
          <label htmlFor="confirm-password" className="label-mono text-slate">Confirm password</label>
          <input id="confirm-password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} />
        </div>
        <p role="alert" className="min-h-5 text-sm text-error">{error}</p>
        <button type="submit" disabled={busy} className="min-h-12 rounded-md bg-obsidian px-5 font-medium text-porcelain transition-colors hover:bg-electric disabled:opacity-50">
          {busy ? 'Saving…' : 'Save new password'}
        </button>
      </form>
    </Shell>
  )
}

// Decides what to show: not connected, signed out, setting a new password, signed in without admin
// rights, or the dashboard. `client` is injectable so the flow can be tested without a live database.
export default function AdminRoute({ client = supabase }) {
  const [phase, setPhase] = useState(client ? 'loading' : 'unconfigured')
  const [email, setEmail] = useState('')
  const recovering = useRef(typeof window !== 'undefined' && /type=recovery/.test(window.location.hash))

  useEffect(() => {
    applyPageMeta({ title: 'Admin | ARCLUME LABS', description: 'Private administration area.', noindex: true })
  }, [])

  useEffect(() => {
    if (!client) return undefined
    let active = true
    const check = async (session) => {
      if (!session) return active && setPhase('signedOut')
      if (recovering.current) return active && setPhase('recovery') // choose a new password before anything else
      const { data, error } = await client.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle()
      if (!active) return
      setEmail(session.user.email ?? '')
      setPhase(error ? 'error' : data ? 'ready' : 'noAccess')
    }
    client.auth.getSession().then(({ data }) => check(data.session))
    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') recovering.current = true
      // Defer database calls out of the auth callback, as the Supabase client requires.
      setTimeout(() => check(session), 0)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [client])

  const adapter = useMemo(() => (client ? createSupabaseAdapter(client) : null), [client])
  const content = useMemo(() => (client ? createContentAdapter(client) : null), [client])
  const signOut = () => client.auth.signOut()

  if (phase === 'unconfigured')
    return (
      <Shell>
        <h1 className="mt-2 text-3xl font-semibold">Admin is not connected yet</h1>
        <p className="mt-3 leading-relaxed text-slate">The database connection has not been set up for this site, so sign in is not available.</p>
      </Shell>
    )
  if (phase === 'loading') return <Shell><p role="status" className="mt-2 text-slate">Loading…</p></Shell>
  if (phase === 'signedOut') return <Login client={client} />
  if (phase === 'recovery')
    return (
      <NewPassword
        client={client}
        onDone={() => {
          recovering.current = false
          window.history.replaceState(null, '', window.location.pathname) // drop the reset tokens from the address bar
          setPhase('loading')
          client.auth.getSession().then(async ({ data }) => {
            const session = data.session
            if (!session) return setPhase('signedOut')
            const { data: row, error } = await client.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle()
            setEmail(session.user.email ?? '')
            setPhase(error ? 'error' : row ? 'ready' : 'noAccess')
          })
        }}
      />
    )
  if (phase === 'noAccess' || phase === 'error')
    return (
      <Shell>
        <h1 className="mt-2 text-3xl font-semibold">{phase === 'error' ? 'Could not check access' : 'No admin access'}</h1>
        <p className="mt-3 leading-relaxed text-slate">
          {phase === 'error' ? 'Something went wrong while checking your account. Please try again.' : 'This account is not authorised to use the admin dashboard.'}
        </p>
        <button type="button" onClick={signOut} className="mt-6 min-h-12 rounded-md bg-obsidian px-5 font-medium text-porcelain hover:bg-electric">Sign out</button>
      </Shell>
    )
  return <AdminApp adapter={adapter} content={content} userEmail={email} onSignOut={signOut} />
}
