-- =============================================================
-- SETUP DATABASE WEBSITE DANAU DUTA
-- Jalankan sekali di Supabase: SQL Editor > New query > tempel > Run.
-- Sebelum menjalankan, ganti email di bagian paling bawah
-- dengan email para pengurus.
-- =============================================================

-- Daftar email yang boleh mengelola website
create table if not exists public.pengurus (
  email text primary key
);

-- Isi website, satu baris per bagian (umum, area, agenda, pengumuman, galeri)
create table if not exists public.konten (
  kunci text primary key,
  data jsonb not null,
  diubah_pada timestamptz not null default now(),
  diubah_oleh text
);

-- Bagian yang boleh disimpan (aman dijalankan ulang bila nanti ada bagian baru)
alter table public.konten drop constraint if exists konten_kunci_check;
alter table public.konten add constraint konten_kunci_check
  check (kunci in ('umum', 'area', 'agenda', 'pengumuman', 'galeri', 'keuangan', 'struktur'));

-- Apakah yang sedang login terdaftar sebagai pengurus?
create or replace function public.is_pengurus()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.pengurus
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Catat otomatis kapan dan oleh siapa konten diubah
create or replace function public.catat_perubahan()
returns trigger
language plpgsql
as $$
begin
  new.diubah_pada := now();
  new.diubah_oleh := auth.jwt() ->> 'email';
  return new;
end;
$$;

drop trigger if exists konten_catat on public.konten;
create trigger konten_catat
  before insert or update on public.konten
  for each row execute function public.catat_perubahan();

-- Hak akses: semua orang boleh membaca, hanya pengurus boleh mengubah
alter table public.pengurus enable row level security;
alter table public.konten enable row level security;

grant select on public.konten to anon, authenticated;
grant insert, update on public.konten to authenticated;
grant select on public.pengurus to authenticated;
grant execute on function public.is_pengurus() to anon, authenticated;

drop policy if exists "publik membaca konten" on public.konten;
create policy "publik membaca konten" on public.konten
  for select using (true);

drop policy if exists "pengurus menambah konten" on public.konten;
create policy "pengurus menambah konten" on public.konten
  for insert to authenticated with check (public.is_pengurus());

drop policy if exists "pengurus mengubah konten" on public.konten;
create policy "pengurus mengubah konten" on public.konten
  for update to authenticated using (public.is_pengurus()) with check (public.is_pengurus());

drop policy if exists "pengurus melihat daftar pengurus" on public.pengurus;
create policy "pengurus melihat daftar pengurus" on public.pengurus
  for select to authenticated using (public.is_pengurus());

-- Tempat penyimpanan foto (publik bisa melihat, hanya pengurus bisa mengunggah)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto', 'foto', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "pengurus mengunggah foto" on storage.objects;
create policy "pengurus mengunggah foto" on storage.objects
  for insert to authenticated with check (bucket_id = 'foto' and public.is_pengurus());

-- Tempat lampiran PDF dari formulir izin lokasi.
-- Pengunjung boleh MENGUNGGAH PDF (maks. 5 MB) tapi tidak bisa melihat daftar file.
-- File hanya bisa dibuka lewat tautan acak yang dikirim ke WhatsApp pengurus.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lampiran', 'lampiran', true, 5242880, array['application/pdf'])
on conflict (id) do nothing;

drop policy if exists "pengunjung mengunggah lampiran pdf" on storage.objects;
create policy "pengunjung mengunggah lampiran pdf" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'lampiran' and name like 'izin/%');

-- =============================================================
-- EMAIL PENGURUS — ganti dengan email asli, satu baris per orang.
-- Untuk menambah pengurus baru nanti, jalankan lagi baris seperti ini saja.
-- =============================================================
insert into public.pengurus (email) values
  ('deswannlzd@gmail.com'),
  ('dumaspokdarwis@gmail.com')
on conflict do nothing;
