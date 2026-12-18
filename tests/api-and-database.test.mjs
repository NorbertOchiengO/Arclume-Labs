// Runs every migration on a real Postgres (PGlite) with Supabase-style roles, checks the row-level security
// rules, then exercises the /api/enquiries handler with a fake Supabase and Resend.
import { PGlite } from '@electric-sql/pglite'
import { readFileSync, readdirSync } from 'node:fs'
import handler from '../api/enquiries.js'
let fail = 0; const check = (n, ok, x='') => { if(!ok) fail++; console.log(ok?'PASS':'FAIL', n, x) }

// ---------- 1. Database: run the real migration on Postgres (PGlite) with Supabase-style roles and auth.uid()
const db = new PGlite()
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema public, auth, storage to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  grant all on storage.objects to authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
`)
for (const file of readdirSync('supabase/migrations').sort()) await db.exec(readFileSync('supabase/migrations/' + file, 'utf8'))
check('all migrations apply', true)
const A='11111111-1111-1111-1111-111111111111', B='22222222-2222-2222-2222-222222222222'
await db.exec(`insert into auth.users values ('${A}','admin@x.co'),('${B}','other@x.co'); insert into public.admins values ('${A}','admin@x.co');
  insert into public.enquiries (name,email,interest,message) values ('Test Person','t@x.co','Systems & ERP','A long enough message for the check constraint.');`)
const as = async (role, sub, sql) => { await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub','${sub}',false);`); try { return await db.query(sql) } finally { await db.exec('reset role') } }
const tryAs = async (role, sub, sql) => { try { const r = await as(role, sub, sql); return { ok:true, rows:r.rows, n:r.affectedRows } } catch(e) { return { ok:false, err:e.message } } }

let r = await tryAs('anon','', 'select * from public.enquiries'); check('anon cannot read enquiries', !r.ok, r.err)
r = await tryAs('anon','', "insert into public.enquiries (name,email,interest,message) values ('Bot Name','b@x.co','x','twenty characters long message here')"); check('anon cannot insert enquiries', !r.ok, r.err)
r = await tryAs('authenticated',B, 'select * from public.enquiries'); check('signed-in non-admin sees 0 enquiries', r.ok && r.rows.length===0)
r = await tryAs('authenticated',B, "update public.enquiries set status='resolved'"); check('non-admin update changes 0 rows', r.ok && !r.n)
r = await tryAs('authenticated',B, 'delete from public.enquiries'); check('non-admin delete removes 0 rows', r.ok && !r.n)
r = await tryAs('authenticated',A, 'select * from public.enquiries'); check('admin reads enquiries', r.ok && r.rows.length===1)
r = await tryAs('authenticated',A, "update public.enquiries set status='in_progress', internal_notes='called them'"); check('admin updates status and notes', r.ok && r.n===1)
r = await tryAs('authenticated',A, "update public.enquiries set message='tampered message that is long enough'"); check('admin cannot edit visitor message', !r.ok, r.err)
r = await tryAs('authenticated',A, "update public.enquiries set status='bogus'"); check('invalid status rejected', !r.ok)
r = await tryAs('authenticated',A, "insert into public.enquiries (name,email,interest,message) values ('Admin Ins','a@x.co','x','twenty characters long message here')"); check('even admins cannot insert via public API', !r.ok, r.err)
r = await tryAs('authenticated',B, 'select * from public.admins'); check('non-admin cannot see admin list', r.ok && r.rows.length===0)
r = await tryAs('authenticated',A, "insert into public.admins values ('"+B+"','other@x.co')"); check('admins table not writable from the API', !r.ok, r.err)
r = await tryAs('authenticated',A, 'delete from public.enquiries'); check('admin deletes enquiry', r.ok && r.n===1)
const upd = await db.query("select 1"); 

// ---------- 2. API handler with a fake Supabase + Resend (fetch is mocked)
const calls = []; let stored = []; let failEmail = false
globalThis.fetch = async (url, init={}) => {
  calls.push({ url: String(url), init })
  const u = String(url)
  if (u.includes('api.resend.com')) return failEmail ? { ok:false, status:500 } : { ok:true, status:200, json: async()=>({}) }
  if (u.includes('/rest/v1/enquiries') && init.method==='POST') { const row={ id:'abc', reference:'AL-2611-0042', ...JSON.parse(init.body) }; stored.push(row); return { ok:true, status:201, json: async()=>[row], headers:new Map() } }
  if (u.includes('/rest/v1/enquiries') && init.method==='PATCH') return { ok:true, status:204, json: async()=>({}) }
  if (u.includes('/rest/v1/enquiries')) return { ok:true, status:206, headers:{ get:(k)=> k==='content-range' ? `0-0/${recentCount}` : null }, json: async()=>[] }
  throw new Error('unexpected '+u)
}
let recentCount = 0
const env = { SUPABASE_URL:'https://x.supabase.co', SUPABASE_SERVICE_ROLE_KEY:'srv', RESEND_API_KEY:'re', ENQUIRY_FROM_EMAIL:'ARCLUME LABS <noreply@arclumelab.co.ke>', ENQUIRY_HASH_SALT:'salt' }
const call = async (req, e=env) => { const out={ code:null, body:null, headers:{} }; const res={ setHeader:(k,v)=>{out.headers[k]=v; return res}, status:(c)=>{out.code=c; return res}, json:(b)=>{out.body=b; return out} }; await handler({ method:'POST', headers:{ host:'arclumelab.co.ke', origin:'https://arclumelab.co.ke', 'x-forwarded-for':'1.2.3.4' }, body:{}, ...req }, res, e); return out }
const good = { timeline:'Within 1 month', name:'Jane Doe', email:'jane@example.com', organization:'Acme', phone:'+254 700 000 000', service:'Systems & ERP', budget:'', message:'We need an ERP for our shop, please advise.' }

let o = await call({ body: good }); check('valid enquiry -> 200', o.code===200 && o.body.ok)
check('stored with interest + hashed ip, no raw ip', stored[0].interest==='Systems & ERP' && stored[0].ip_hash.length===64 && !JSON.stringify(stored[0]).includes('1.2.3.4'))
const mails = calls.filter(c=>c.url.includes('resend'))
check('2 emails sent (studio + visitor)', mails.length===2)
const m1 = JSON.parse(mails[0].init.body), m2 = JSON.parse(mails[1].init.body)
check('studio mail -> info@, reply-to visitor, no empty budget line', m1.to[0]==='info@arclumelab.co.ke' && m1.reply_to==='jane@example.com' && !m1.text.includes('Budget') && m1.text.includes('Phone: +254'))
check('visitor confirmation mail carries the reference', m2.to[0]==='jane@example.com' && m2.subject==='We received your enquiry (AL-2611-0042)' && m2.text.includes('AL-2611-0042'))
check('studio mail includes timeline and reference', m1.text.includes('Timeline: Within 1 month') && m1.text.includes('Reference: AL-2611-0042'))
check('timeline stored', stored[0].timeline==='Within 1 month')
check('response returns the reference', o.body.reference==='AL-2611-0042')
check('service-role key only sent to Supabase', calls.every(c => !c.url.includes('resend') || !c.init.headers.apikey))
check('marked notification_sent', calls.some(c=>c.init.method==='PATCH'))

for (const [name, body] of [['short name',{...good,name:'A'}],['bad email',{...good,email:'nope'}],['bad phone',{...good,phone:'abc'}],['no interest',{...good,service:''}],['short message',{...good,message:'too short'}]]) { o = await call({ body }); check('rejects '+name, o.code===400) }
const before = stored.length
o = await call({ body: { ...good, website:'http://spam' } }); check('honeypot: silent 200, nothing stored', o.code===200 && stored.length===before)
o = await call({ headers:{ host:'arclumelab.co.ke', origin:'https://evil.example' }, body: good }); check('foreign origin -> 403', o.code===403)
o = await call({ method:'GET' }); check('GET -> 405', o.code===405)
recentCount = 5; o = await call({ body: good }); check('6th enquiry in an hour -> 429', o.code===429); recentCount = 0
o = await call({ body: good }, { ...env, SUPABASE_URL:'' }); check('unconfigured -> 503 (never pretends)', o.code===503)
failEmail = true; stored.length = 0; o = await call({ body: good }); check('email failure still stores + returns 200', o.code===200 && stored.length===1); failEmail = false
const e2 = await call({ body: good }, { ...env, RESEND_API_KEY:'' }); check('no Resend key: stores, skips email', e2.code===200)
check('responses are not cached', o.headers['Cache-Control']==='no-store')
console.log(fail ? `\n${fail} FAILED` : '\nALL PASSED'); process.exit(fail?1:0)
