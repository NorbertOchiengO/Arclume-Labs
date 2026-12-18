-- ARCLUME LABS: admin-managed FAQs and products, with public read access to published rows only.

create table public.faqs (
  id         uuid primary key default gen_random_uuid(),
  category   text not null check (category in ('general', 'websites-software', 'products-systems', 'pricing-payments', 'delivery-support')),
  question   text not null check (char_length(question) between 5 and 300),
  answer     text not null check (char_length(answer) between 1 and 4000), -- blank line = new paragraph
  link_label text check (char_length(link_label) <= 80),
  link_to    text check (char_length(link_to) <= 200),
  position   integer not null default 0,
  published  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index faqs_category_position_idx on public.faqs (category, position);

create table public.products (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name       text not null check (char_length(name) between 2 and 120),
  category   text not null check (char_length(category) between 2 and 80),
  status     text not null check (status in ('Available', 'In Development', 'Coming Soon')),
  tagline    text check (char_length(tagline) <= 200),
  overview   text not null check (char_length(overview) between 10 and 2000),
  problem    text check (char_length(problem) <= 2000),
  audience   text[] not null default '{}',
  industries text[] not null default '{}',
  features   text[] not null default '{}',
  technical  jsonb not null default '[]',
  pricing    text check (char_length(pricing) <= 500),
  image_url  text check (char_length(image_url) <= 500),
  related    text[] not null default '{}',
  published  boolean not null default false, -- nothing is public until an admin publishes it
  position   integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger faqs_set_updated_at before update on public.faqs for each row execute function public.set_updated_at();
create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();

alter table public.faqs enable row level security;
alter table public.products enable row level security;
revoke all on public.faqs, public.products from anon, authenticated;
grant select on public.faqs, public.products to anon, authenticated;
grant insert, update, delete on public.faqs, public.products to authenticated; -- still gated by the admin policies below

create policy "public reads published faqs" on public.faqs for select to anon, authenticated using (published);
create policy "public reads published products" on public.products for select to anon, authenticated using (published);
create policy "admins read all faqs" on public.faqs for select to authenticated using (public.is_admin());
create policy "admins read all products" on public.products for select to authenticated using (public.is_admin());
create policy "admins insert faqs" on public.faqs for insert to authenticated with check (public.is_admin());
create policy "admins update faqs" on public.faqs for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete faqs" on public.faqs for delete to authenticated using (public.is_admin());
create policy "admins insert products" on public.products for insert to authenticated with check (public.is_admin());
create policy "admins update products" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete products" on public.products for delete to authenticated using (public.is_admin());

-- Product images: public to view, writable only by admins. JPEG, PNG or WebP up to 2 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
create policy "admins upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());
create policy "admins update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and public.is_admin());
create policy "admins delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- Starting FAQs (the answers already on the website). The two without a verified answer start unpublished.
insert into public.faqs (category, question, answer, link_label, link_to, position, published) values
  ('general', 'What is ARCLUME LABS?', 'ARCLUME LABS is an independent technology and digital studio working across software, systems, infrastructure, and creative design.', null, null, 0, true),
  ('general', 'What services does ARCLUME LABS provide?', 'Five areas: Digital & Software, Systems & ERP, Infrastructure, Creative & Identity, and Technology Services. The Services section lists what each one includes.', 'See our services', '/#services', 1, true),
  ('general', 'Where is ARCLUME LABS based?', 'Pending: this answer has not been supplied yet. Studio location, as the company wants it published.', null, null, 2, false),
  ('general', 'Does ARCLUME LABS work with international clients?', 'Pending: this answer has not been supplied yet. Confirmation of whether and where the studio takes on clients outside its home market.', null, null, 3, false),
  ('general', 'What industries does the company serve?', 'The projects on our Work page cover logistics, healthcare, nonprofit, hospitality, aviation and pharmacy. Most are concept or demonstration projects, and each one is labelled to show which. If your industry is not listed, send an enquiry and describe what you need.', 'View our work', '/work', 4, true),
  ('general', 'Is ARCLUME LABS a registered company?', 'Registration details are not published on this website. If you need them, ask through the contact form or at info@arclumelab.co.ke.', null, null, 5, true),
  ('general', 'How can I contact ARCLUME LABS?', 'Email info@arclumelab.co.ke, call one of the numbers in the footer, message us on WhatsApp, or use the contact form.', 'Go to the contact form', '/#contact', 6, true),
  ('websites-software', 'How much does it cost to develop a website?', 'It depends on the scope: the number of pages, the features, the content and any integrations. We do not publish fixed prices. Describe your project in an enquiry to discuss cost.', null, null, 0, true),
  ('websites-software', 'How long does it take to develop a website?', 'That depends on size and complexity, and on how quickly content and feedback arrive. A timeline is discussed once your requirements are clear.', null, null, 1, true),
  ('websites-software', 'Do you develop custom websites or use templates?', 'We build custom websites and web applications designed around real business needs. If you have preferences about the approach, mention them in your enquiry.', null, null, 2, true),
  ('websites-software', 'Can you redesign or improve an existing website?', 'Send us the address of your current site and what you would like to improve, and we will discuss what is possible.', null, null, 3, true),
  ('websites-software', 'Do you develop web applications and custom software?', 'Yes. Web applications, internal platforms, custom software and API integrations are part of our Digital & Software service.', null, null, 4, true),
  ('websites-software', 'Will my website work on mobile devices?', 'The websites we build are designed to work across screen sizes, from phones to desktop computers.', null, null, 5, true),
  ('websites-software', 'Can I update my website content myself?', 'That depends on how the site is built. If it matters to you, say so in your enquiry so it can be planned from the start.', null, null, 6, true),
  ('websites-software', 'Do you provide website hosting and domain registration?', 'Hosting and deployment are part of our Systems & ERP service. Ask in your enquiry what your project needs, including your domain name.', null, null, 7, true),
  ('websites-software', 'Will I own my website after development?', 'Ownership and licensing terms should be confirmed with us before a project begins. Please raise this in your enquiry.', null, null, 8, true),
  ('websites-software', 'Do you provide website maintenance and technical support?', 'Ongoing maintenance and IT support are listed under our Technology Services. Scope and terms are discussed for each project.', null, null, 9, true),
  ('products-systems', 'What software products does ARCLUME LABS offer?', 'Products are listed on the Products page together with their status. If a product is not listed there, it is not available yet.', 'View products', '/products', 0, true),
  ('products-systems', 'Can I request a demonstration of a product?', 'Use the request-a-demo action on a product page where one is offered, or send an enquiry through the contact form and name the product.', null, null, 1, true),
  ('products-systems', 'Do you develop custom ERP systems?', 'ERP solutions and connected business systems are part of our Systems & ERP service. Tell us how your business works and what you need to manage.', null, null, 2, true),
  ('products-systems', 'Can your systems be customised to suit my business?', 'Our Systems & ERP work is built around how a business operates. For a specific product, ask in your enquiry what can be configured.', null, null, 3, true),
  ('products-systems', 'Do you provide implementation and training?', 'Our process includes deployment and ongoing support. If your team needs training, mention it in your enquiry so it can be scoped.', 'See our process', '/#process', 4, true),
  ('products-systems', 'Can your software integrate with existing business systems?', 'API and system integrations are part of what we offer. What is possible depends on the systems involved, so describe them in your enquiry.', null, null, 5, true),
  ('products-systems', 'How do I report a technical issue?', 'Email info@arclumelab.co.ke with the website or product concerned, what you expected, what happened instead, and screenshots if you have them.', null, null, 6, true),
  ('pricing-payments', 'How do I get a quotation?', 'Send an enquiry through the contact form. Describe what you need, add a budget range if you have one, and mention any deadline. We use that to discuss scope and cost with you.', 'Send an enquiry', '/#contact', 0, true),
  ('pricing-payments', 'Do you require a deposit before starting a project?', 'Payment terms are discussed for each project. Ask about deposits and payment schedules when you send your enquiry.', null, null, 1, true),
  ('pricing-payments', 'What payment methods do you accept?', 'We have not published a list of payment methods. Ask in your enquiry which options are available for your project.', null, null, 2, true),
  ('pricing-payments', 'Can I request a customised package?', 'Because pricing depends on requirements, proposals are shaped around what you need. Describe it in an enquiry.', null, null, 3, true),
  ('pricing-payments', 'Are maintenance and hosting included in development costs?', 'Do not assume either way. Whether they are included or separate is confirmed for each project, so ask when you request a quotation.', null, null, 4, true),
  ('pricing-payments', 'Are there recurring subscription fees for your products?', 'Product pricing, including whether any recurring fees apply, appears on a product page once it is confirmed. Contact us for current details.', null, null, 5, true),
  ('delivery-support', 'What happens after I submit an enquiry?', 'Your enquiry reaches our team, and we reply to the email address you gave to talk through your requirements.', null, null, 0, true),
  ('delivery-support', 'Will I receive updates during development?', 'Our process builds the solution iteratively, with testing along the way. How often you receive updates is agreed for each project.', null, null, 1, true),
  ('delivery-support', 'Can I request changes during a project?', 'Feedback can shape the work, because we build iteratively. How a change affects scope, cost and timing is discussed when you ask for it.', null, null, 2, true),
  ('delivery-support', 'What happens if I experience a problem after launch?', 'Our process ends with a Support step. Email info@arclumelab.co.ke and describe the problem, including what you expected and what happened.', null, null, 3, true),
  ('delivery-support', 'Do you offer ongoing maintenance?', 'Yes. Ongoing maintenance, software updates and system optimisation are listed under Technology Services.', 'See our services', '/#services', 4, true),
  ('delivery-support', 'How do I request technical support?', 'Email info@arclumelab.co.ke with the website or system concerned and a description of what is going wrong, or use the contact form.', null, null, 5, true),
  ('delivery-support', 'Do you work with businesses on long-term technology projects?', 'Our approach does not end at launch: the final step of our process is to maintain, improve and adapt the solution as needs evolve.', null, null, 6, true);
