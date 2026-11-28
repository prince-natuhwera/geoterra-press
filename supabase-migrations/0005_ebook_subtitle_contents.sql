-- 2026-11-28 — redesign: book pages show a subtitle and the table of contents.
-- Both optional; admin edits them in the ebook form (contents: one chapter per line).
alter table public.ebooks
  add column subtitle text,
  add column contents text[] not null default '{}';
