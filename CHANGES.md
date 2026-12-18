# ARCLUME LABS: change log

## Stage 1
- Official email `info@arclumelab.co.ke` and domain `https://arclumelab.co.ke` replace the old Gmail address and placeholder domain (business.js, index.html, robots.txt, Privacy Policy wording, README).
- SEO: canonical URL, absolute Open Graph and Twitter image, Organization structured data, per-page canonical and social tags (`src/lib/pageMeta.js`), `robots.txt` with sitemap line, and a `sitemap.xml` generated on every build.
- Navigation: Home, Work, Products, Services, Process, About, Contact. Admin is not linked anywhere public.
- Products: `/products` and `/products/:slug`, driven by `src/data/products.js`. The catalogue is empty on purpose until real products are added.
- FAQ: `/faq` with five categories, an accessible accordion, FAQPage structured data and a closing contact action. Content is in `src/data/faqs.js`; two answers are hidden until verified (studio location, international clients).

## Stage 2
- Case-study pages: `/work/:slug` for every project, linked from each card ("Read the case study"). The existing links from the cards to the live sites are unchanged. Challenge, solution and technologies sections stay hidden until filled in `src/data/projects.js`, because they are not verified.
- Services: business-focused descriptions, a "Suited to" line, and an enquiry link per service that opens the contact form with that service selected.
- Contact form: "Full name", optional phone number, and a "Service or product of interest" list that includes published products. "Request a demo" on a product page preselects it. Privacy Policy updated for the phone field.
- Sitemap includes the six project pages.

## Stage 3a: stored enquiries (backend foundation)
- `supabase/migrations/20261119000001_enquiries_and_admins.sql`: `enquiries` and `admins` tables with row-level security. Visitors and signed-in non-admins can read, change or insert nothing. Only listed admins can read enquiries, change their status and internal notes, or delete them. Nobody can edit what a visitor wrote, and enquiries can only be created through the API.
- `api/enquiries.js`: server-side endpoint with validation, a honeypot field, same-origin check, a limit of 5 enquiries per hour per visitor (by one-way IP hash), storage in Supabase, and email through Resend to `info@arclumelab.co.ke` plus a confirmation to the visitor. If email fails, the enquiry is still stored. If the backend is not configured it returns an error; it never pretends to save.
- `vercel.json`: the catch-all rewrite now excludes `/api/`.
- Privacy Policy mentions the hashed IP.
- The form keeps working as before until `VITE_FORM_ENDPOINT=/api/enquiries` is set.

## Stage 3b: WhatsApp and admin sign-in
- WhatsApp chat button on every public page (`wa.me/254743999130`, pre-filled greeting), plus a "Chat on 0743 999 130" link in the contact details. FAQ and Privacy Policy mention WhatsApp.
- `/admin`: real sign-in (Supabase email and password). Only accounts listed in the `admins` table see the dashboard; other signed-in accounts see "No admin access". If the database is not configured it says so and shows no login form. Lazy-loaded, so the public site does not download it. Sent with `noindex` and no-store headers (`vercel.json`).
- The dashboard (`src/admin`) reads and manages real enquiries: status and internal notes only; deletions that are blocked report failure. New dependency: `@supabase/supabase-js` (commit `package-lock.json` with it).
- Verified on the live database (rolled-back test): visitors cannot read or insert; non-admins see and change nothing; admins can read, update status/notes and delete, but cannot edit visitor messages or insert.

## Stage 4: FAQs and products managed from the dashboard
- **FAQs** (`Admin > FAQs`): add, edit, delete (with confirmation), choose a category, reorder within a category, publish or hide. Link addresses must start with `/` or `https://`.
- **Products** (`Admin > Products`): add, edit, delete (with confirmation), status (Available, In Development, Coming Soon), overview, problem, audience, industries, features, technical details, pricing, related products, image upload (JPEG, PNG or WebP up to 2 MB), publish or keep as draft. New products are drafts until published; the catalogue starts empty.
- **Overview** now also shows published and draft product counts (from stored data only).
- The public FAQ, Products, product detail and contact-form pages read published rows from the database, with a loading state, and fall back to the built-in content if the database is unavailable. Changes show on the website straight away.
- `supabase/migrations/20261120000002_content_faqs_products.sql` (already applied to `arclumelabs`): `faqs` and `products` tables, a public `product-images` storage bucket, and the 37 existing FAQs as starting content (the two without a verified answer start hidden). Visitors can read published rows only; only admins can write. Verified on the live database with a rolled-back test.
- The sitemap build also lists published database products (needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` at build time); products published later appear in it after the next deploy.

## Stage 5: projects, services and site settings managed from the dashboard
- **Projects** (`Admin > Projects`): add, edit, delete (with confirmation), type (Concept, Portfolio demo, Live website, with a plain-language note), overview, what it includes, challenge, solution, technologies, live site, optional second link and source-code link (all must be `https://`), screenshot upload, "show on the home page", publish or keep as draft. Challenge, solution and technologies stay hidden on the case-study page until filled in. The six existing projects are already in the database, published.
- **Services** (`Admin > Services`): edit the description, "Suited to" line, features and whether each service is shown. The five categories are fixed: they cannot be added, renamed or deleted (enforced in the database). Hiding one removes it from the Services section, footer and contact form.
- **Website settings** (`Admin > Settings`): official email, phone numbers, WhatsApp number, optional registered name, registration number and postal address (shown on the legal pages only when filled), social links, footer overview, and the home page title and description for search results. Phone and WhatsApp numbers can be typed as 0743 999 130 and are converted to international format.
- The public site shows the built-in content immediately and swaps in the database content as soon as it loads, falling back to the built-in content if the database is unreachable.
- Overview adds a published-projects count.
- `supabase/migrations/20261121000003_projects_services_settings.sql` (already applied to `arclumelabs`): `projects`, `services`, `site_settings` tables, a public `project-images` bucket, and the current website content as starting data. Verified on the live database with a rolled-back test.
- Limits: FAQ answers contain the email address as plain text, so edit them if the email changes. Search engines pick up home page title changes gradually. The sitemap lists database projects and products as of the last deploy.

## Stage 6: pre-launch hardening and quotation tracking
- **Quotation tracking:** every enquiry gets a reference number (for example `AL-2611-0042`), shown to the visitor on the form and in the confirmation email, and to admins in the dashboard. New optional "When would you like to start?" field. New statuses **Quoted** and **Won**. Overview shows counts for each.
- **CSV export:** Admin > Enquiries has "Export N to CSV" for the current search and filter (includes status, reference and internal notes). Cells that spreadsheet apps could run as formulas are neutralised.
- **Forgot password:** the sign-in page has "Forgot your password?". The reset email link opens the dashboard on a "Choose a new password" screen (at least 12 characters) before granting access. The message is the same whether or not an account exists. **Needs setup in Supabase:** Authentication > URL Configuration: set Site URL to `https://arclumelab.co.ke` and add `https://arclumelab.co.ke/admin` to Redirect URLs.
- **Security headers** (`vercel.json`) on every page: Content-Security-Policy (own scripts only; images and data from the site and Supabase), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and frame blocking. If a future feature loads something from another site (analytics, an embedded map, a font service), add that address to the policy.
- **Automated tests and CI:** `npm test` runs 127 checks (site pages, database rules on every migration, the enquiry endpoint, dashboard behaviour). `.github/workflows/ci.yml` runs the build and tests on every push to `main`. A failing run does not stop Vercel deploying; it flags the problem.
- `supabase/migrations/20261122000004_enquiry_reference_timeline_statuses.sql` (already applied to `arclumelabs`). Verified on the live database with a rolled-back test.
- The budget choices on the form are in US dollars (`Under $1,000` and so on). Change them in `BUDGET_OPTIONS` in `Contact.jsx` if you quote in shillings.

## Routes added
`/products`, `/products/:slug`, `/faq`, `/work/:slug`, `/admin`, `POST /api/enquiries`

## Environment variables
Set in Vercel (Project Settings > Environment Variables):
- `VITE_FORM_ENDPOINT=/api/enquiries` (public; switches the form to the API)
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (public; from the arclumelabs Supabase project, Project Settings > API; used by `/admin`)
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server only; the secret key is entered only in Vercel)
- `RESEND_API_KEY`, `ENQUIRY_FROM_EMAIL`, `ENQUIRY_NOTIFY_EMAIL` (server only; the sending domain must be verified in Resend)
- `ENQUIRY_HASH_SALT` (server only; any long random string)
`VITE_CONTACT_EMAIL` still works as before.

## Needs your input
- Verified answers for the two hidden FAQs; review the rest.
- Real products, statuses and screenshots (`products.js`).
- Review the service descriptions and "Suited to" lines.
- Verified challenge, solution and technologies per project; confirm whether Winrose Pharma was client work.
- Social media links (`socialLinks` in `navigation.js`) and legal details in `business.js`.
- Colour decision: the site uses electric blue; the brief named green and purple. Nothing was changed.

## Not done yet
Product screenshots (one image per product today), and Turnstile or similar bot protection if the honeypot and rate limit prove too weak.

## Deploy checklist
1. Commit to `main`; Vercel redeploys automatically.
2. In Vercel, add `arclumelab.co.ke` under the project's Domains and confirm DNS.
3. Open `/sitemap.xml`, `/robots.txt`, `/products`, `/faq` and a `/work/...` page on the live domain.
4. The Supabase project `arclumelabs` already has the migration applied. In Supabase, create your user (Authentication > Users, auto-confirm), turn off public sign-ups, then add the user to `public.admins`. Set the environment variables above and redeploy.
5. Send a test enquiry and confirm it appears in the table and both emails arrive.
6. Check a shared link preview (WhatsApp or LinkedIn) shows the OG image.
