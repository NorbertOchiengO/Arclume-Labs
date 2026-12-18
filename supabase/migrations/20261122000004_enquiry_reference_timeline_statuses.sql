-- Quotation tracking: a reference number, a timeline, and "quoted" and "won" statuses.

alter table public.enquiries drop constraint enquiries_status_check;
alter table public.enquiries add constraint enquiries_status_check
  check (status in ('new', 'in_progress', 'quoted', 'won', 'resolved', 'archived'));

create sequence public.enquiry_reference_seq;
revoke all on sequence public.enquiry_reference_seq from anon, authenticated;

alter table public.enquiries add column timeline text check (char_length(timeline) <= 80);
-- Shown to the visitor in the confirmation email and to admins, e.g. AL-2611-0042.
alter table public.enquiries add column reference text not null unique
  default ('AL-' || to_char(now() at time zone 'utc', 'YYMM') || '-' || lpad(nextval('public.enquiry_reference_seq')::text, 4, '0'));
