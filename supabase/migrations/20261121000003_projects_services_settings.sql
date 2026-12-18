-- ARCLUME LABS: admin-managed projects, services and site settings.

create table public.projects (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  title        text not null check (char_length(title) between 2 and 120),
  category     text not null check (char_length(category) between 2 and 80),
  type         text not null check (type in ('Concept', 'Portfolio demo', 'Live website')),
  description  text not null check (char_length(description) between 10 and 1000),
  highlights   text[] not null default '{}',
  challenge    text check (char_length(challenge) <= 2000),
  solution     text check (char_length(solution) <= 2000),
  technologies text[] not null default '{}',
  url          text not null check (url ~ '^https://' and char_length(url) <= 300),
  alt_url      text check (alt_url ~ '^https://' and char_length(alt_url) <= 300),
  alt_label    text check (char_length(alt_label) <= 60),
  source_url   text check (source_url ~ '^https://' and char_length(source_url) <= 300),
  image_url    text check (image_url ~ '^(/|https://)' and char_length(image_url) <= 500),
  palette      jsonb,
  featured     boolean not null default false,
  published    boolean not null default false, -- nothing is public until an admin publishes it
  position     integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Services keep their fixed categories: admins edit the wording and visibility, not the list itself.
create table public.services (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  number       text not null,
  title        text not null,
  description  text not null check (char_length(description) between 10 and 1000),
  serves       text check (char_length(serves) <= 300),
  capabilities text[] not null default '{}',
  visible      boolean not null default true,
  position     integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- One row only (id is always true).
create table public.site_settings (
  id                    boolean primary key default true check (id),
  contact_email         text not null check (contact_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' and char_length(contact_email) <= 254),
  phones                jsonb not null default '[]',
  whatsapp_display      text check (char_length(whatsapp_display) <= 30),
  whatsapp_number       text check (whatsapp_number ~ '^[1-9][0-9]{8,14}$'),
  legal_name            text check (char_length(legal_name) <= 160),
  registration_number   text check (char_length(registration_number) <= 80),
  postal_address        text check (char_length(postal_address) <= 300),
  social_links          jsonb not null default '[]',
  footer_overview       text check (char_length(footer_overview) <= 400),
  home_meta_title       text check (char_length(home_meta_title) <= 70),
  home_meta_description text check (char_length(home_meta_description) <= 200),
  updated_at            timestamptz not null default now()
);

create trigger projects_set_updated_at before update on public.projects for each row execute function public.set_updated_at();
create trigger services_set_updated_at before update on public.services for each row execute function public.set_updated_at();
create trigger site_settings_set_updated_at before update on public.site_settings for each row execute function public.set_updated_at();

alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.site_settings enable row level security;
revoke all on public.projects, public.services, public.site_settings from anon, authenticated;
grant select on public.projects, public.services, public.site_settings to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant update (description, serves, capabilities, visible, position) on public.services to authenticated; -- no insert, delete or renaming
grant update on public.site_settings to authenticated;                                                    -- no insert or delete

create policy "public reads published projects" on public.projects for select to anon, authenticated using (published);
create policy "admins read all projects" on public.projects for select to authenticated using (public.is_admin());
create policy "admins insert projects" on public.projects for insert to authenticated with check (public.is_admin());
create policy "admins update projects" on public.projects for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete projects" on public.projects for delete to authenticated using (public.is_admin());

create policy "public reads visible services" on public.services for select to anon, authenticated using (visible);
create policy "admins read all services" on public.services for select to authenticated using (public.is_admin());
create policy "admins update services" on public.services for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public reads site settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admins update site settings" on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-images', 'project-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
create policy "admins upload project images" on storage.objects for insert to authenticated with check (bucket_id = 'project-images' and public.is_admin());
create policy "admins update project images" on storage.objects for update to authenticated using (bucket_id = 'project-images' and public.is_admin());
create policy "admins delete project images" on storage.objects for delete to authenticated using (bucket_id = 'project-images' and public.is_admin());

-- Starting content: what the website already shows.
insert into public.projects (slug, title, category, type, description, highlights, challenge, solution, technologies, url, alt_url, alt_label, image_url, palette, featured, published, position) values
  ('arclume-freight', 'ARCLUME Freight', 'Logistics & Transport', 'Portfolio demo', 'A freight and logistics website covering transportation, warehousing, cargo handling and last-mile delivery, with an online shipping-quote request.', array['Transportation', 'Warehousing', 'Cargo handling', 'Last-mile delivery', 'Online shipping-quote request']::text[], null, null, array[]::text[], 'https://arclume-freight.vercel.app/', null, null, '/work/arclume-freight.jpg', '{"bg":"#14263D","fg":"#F6F5F1","accent":"#8FA7FF"}'::jsonb, true, true, 0),
  ('novacare-health-centre', 'NovaCare Health Centre', 'Healthcare', 'Concept', 'A healthcare website for a fictional health centre: services, sample clinicians and a demonstration appointment request.', array['Services', 'Sample clinicians', 'Demonstration appointment request']::text[], null, null, array[]::text[], 'https://nova-care-health-center.vercel.app/', null, null, '/work/novacare-health-centre.jpg', '{"bg":"#176B61","fg":"#F6F5F1","accent":"#BFEBE3"}'::jsonb, true, true, 1),
  ('imara-impact-foundation', 'Imara Impact Foundation', 'Nonprofit & Impact', 'Concept', 'A nonprofit website for a fictional foundation focused on youth empowerment, education access and sustainable livelihoods, with programs and ways to get involved.', array['Programs', 'Ways to get involved', 'Focus on youth empowerment, education access and sustainable livelihoods']::text[], null, null, array[]::text[], 'https://imara-impact-foundation.vercel.app/', null, null, '/work/imara-impact-foundation.jpg', '{"bg":"#173C2B","fg":"#F6F5F1","accent":"#C9E7B4"}'::jsonb, true, true, 2),
  ('thousand-sunny-resort', 'Thousand Sunny Resort', 'Hospitality & Resorts', 'Concept', 'A fictional boutique resort: sample rooms, experiences and dining, with a demonstration stay enquiry.', array['Sample rooms', 'Experiences', 'Dining', 'Demonstration stay enquiry']::text[], null, null, array[]::text[], 'https://thousand-sunny-resort.vercel.app/', 'https://thousand-sunny-henna.vercel.app/', 'Earlier version', '/work/thousand-sunny-resort.jpg', '{"bg":"#123B36","fg":"#F6F5F1","accent":"#E8C88A"}'::jsonb, true, true, 3),
  ('wings-of-freedom', 'Wings of Freedom', 'Aviation & Travel', 'Concept', 'An airline website built around flight search, fare deals, destinations, cabin classes and a loyalty program.', array['Flight search', 'Fare deals', 'Destinations', 'Cabin classes', 'Loyalty program']::text[], null, null, array[]::text[], 'https://wings-of-freedom-lovat.vercel.app/', null, null, '/work/wings-of-freedom.jpg', '{"bg":"#101A2E","fg":"#F6F5F1","accent":"#8FA7FF"}'::jsonb, false, true, 4),
  ('winrose-pharma', 'Winrose Pharma', 'Pharmacy & Healthcare', 'Live website', 'A website for a community pharmacy in Utawala, Nairobi: services, opening hours, location, and medicine requests sent through WhatsApp.', array['Services', 'Opening hours', 'Location', 'Medicine requests sent through WhatsApp']::text[], null, null, array[]::text[], 'https://winrose-pharma.vercel.app/', null, null, '/work/winrose-pharma.jpg', '{"bg":"#0F6B58","fg":"#F6F5F1","accent":"#BFEBE3"}'::jsonb, false, true, 5);

insert into public.services (slug, number, title, description, serves, capabilities, visible, position) values
  ('digital-software', '01', 'Digital & Software', 'Websites, web applications and custom software built around how your business actually works, so customers can find you and your team can get work done.', 'Businesses that need a website, an online service, or software that fits the way they work.', array['Business websites', 'Landing pages', 'Web applications', 'Custom software', 'Frontend and backend development', 'API integrations']::text[], true, 0),
  ('systems-erp', '02', 'Systems & ERP', 'Connected business systems, from ERP and point-of-sale to workflow automation, so information is entered once and available where it is needed.', 'Organisations running on spreadsheets, paper or disconnected tools that want one joined-up system.', array['ERP solutions', 'POS systems', 'Database design', 'Business workflow automation', 'System integrations', 'Hosting and deployment']::text[], true, 1),
  ('infrastructure', '03', 'Infrastructure', 'Dependable networks, devices and set-up planning, so the technology your business relies on keeps working.', 'Offices and small businesses setting up or maintaining their computers and networks.', array['Network installation and configuration', 'Hardware setup', 'Computer maintenance', 'IT infrastructure planning', 'Troubleshooting', 'Installation and ongoing maintenance']::text[], true, 2),
  ('creative-identity', '04', 'Creative & Identity', 'Brand identities, graphics and interface design that make a business easy to recognise and easy to understand.', 'New and established businesses building or refreshing how they look and communicate.', array['Branding and visual identity', 'Graphic design', 'UI/UX design', 'Digital assets', 'Marketing materials', 'Merchandise design']::text[], true, 3),
  ('technology-services', '05', 'Technology Services', 'Practical support, updates and advice that keep existing technology secure and dependable.', 'Businesses that already have systems in place and want them looked after.', array['IT support', 'Software updates', 'System optimization', 'Troubleshooting', 'Technical consulting', 'Ongoing maintenance']::text[], true, 4);

insert into public.site_settings (id, contact_email, phones, whatsapp_display, whatsapp_number) values
  (true, 'info@arclumelab.co.ke', '[{"display":"0743 999 130","tel":"+254743999130"},{"display":"0114 545 280","tel":"+254114545280"},{"display":"0112 666 906","tel":"+254112666906"}]'::jsonb, '0743 999 130', '254743999130');
