-- Buckets reserved for future file uploads.
insert into storage.buckets (id, name, public)
values
  ('offers-documents', 'offers-documents', false),
  ('invoices-documents', 'invoices-documents', false),
  ('incoming-documents', 'incoming-documents', false),
  ('event-photos', 'event-photos', false)
on conflict (id) do nothing;
