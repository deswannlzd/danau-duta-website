-- =========================================================
-- Pengajuan izin lokasi (jalankan SETELAH supabase-setup.sql)
-- - Pemohon mengajukan lewat website; data tersimpan di tabel izin.
-- - Pengajuan otomatis ditolak bila AREA yang sama sudah dipakai
--   pada tanggal dan jam yang bertabrakan (status menunggu/disetujui).
--   Area berbeda di jam yang sama tetap boleh.
-- - "Seluruh kawasan" dianggap bertabrakan dengan semua area.
-- - Persetujuan tetap manual oleh pengurus di halaman admin.
-- =========================================================

create table if not exists public.izin (
  id          uuid primary key default gen_random_uuid(),
  kode        text not null unique,
  nama        text not null,
  kontak      text not null,
  kegiatan    text not null,
  area        text not null,
  tanggal     date not null,
  jam_mulai   time not null,
  jam_selesai time not null,
  peserta     int  not null check (peserta > 0),
  ket         text,
  status      text not null default 'menunggu'
              check (status in ('menunggu', 'disetujui', 'ditolak', 'dibatalkan')),
  catatan     text,
  dibuat_pada timestamptz not null default now(),
  diubah_pada timestamptz not null default now(),
  diubah_oleh text,
  check (jam_selesai > jam_mulai)
);
create index if not exists izin_tanggal_idx on public.izin (tanggal, area);

alter table public.izin enable row level security;
revoke all on public.izin from anon;
grant select, update, delete on public.izin to authenticated;

drop policy if exists "pengurus baca izin" on public.izin;
create policy "pengurus baca izin" on public.izin for select to authenticated using (public.is_pengurus());
drop policy if exists "pengurus ubah izin" on public.izin;
create policy "pengurus ubah izin" on public.izin for update to authenticated using (public.is_pengurus()) with check (public.is_pengurus());
drop policy if exists "pengurus hapus izin" on public.izin;
create policy "pengurus hapus izin" on public.izin for delete to authenticated using (public.is_pengurus());

-- Apakah ada pengajuan lain yang bertabrakan (area sama / seluruh kawasan, jam beririsan)?
create or replace function public.izin_bentrok(p_area text, p_tanggal date, p_mulai time, p_selesai time, p_kecuali uuid default null)
returns setof public.izin
language sql stable security definer set search_path = public as $$
  select * from public.izin i
  where i.tanggal = p_tanggal
    and i.status in ('menunggu', 'disetujui')
    and (p_kecuali is null or i.id <> p_kecuali)
    and (i.area = p_area or i.area = 'Seluruh kawasan' or p_area = 'Seluruh kawasan')
    and i.jam_mulai < p_selesai and p_mulai < i.jam_selesai
  order by i.jam_mulai;
$$;
revoke all on function public.izin_bentrok(text, date, time, time, uuid) from public, anon, authenticated;

-- Dipanggil dari formulir website (tanpa login).
create or replace function public.ajukan_izin(
  p_nama text, p_kontak text, p_kegiatan text, p_area text, p_tanggal date,
  p_mulai time, p_selesai time, p_peserta int, p_ket text default null)
returns text
language plpgsql volatile security definer set search_path = public as $$
declare
  v_kode text;
  v_b public.izin;
  v_hari_ini date := (now() at time zone 'Asia/Jakarta')::date;
begin
  p_nama := btrim(coalesce(p_nama, '')); p_kontak := btrim(coalesce(p_kontak, ''));
  p_kegiatan := btrim(coalesce(p_kegiatan, '')); p_area := btrim(coalesce(p_area, ''));
  p_ket := nullif(btrim(coalesce(p_ket, '')), '');
  if p_nama = '' or p_kontak = '' or p_kegiatan = '' or p_area = '' then raise exception 'DATA: Data belum lengkap.'; end if;
  if length(p_nama) > 100 or length(p_kontak) > 30 or length(p_kegiatan) > 150 or length(p_area) > 100 or length(coalesce(p_ket, '')) > 1000 then
    raise exception 'DATA: Isian terlalu panjang.';
  end if;
  if p_tanggal is null or p_tanggal < v_hari_ini then raise exception 'DATA: Tanggal sudah lewat.'; end if;
  if p_tanggal > v_hari_ini + 365 then raise exception 'DATA: Tanggal paling jauh satu tahun dari sekarang.'; end if;
  if p_mulai is null or p_selesai is null or p_selesai <= p_mulai then raise exception 'DATA: Jam selesai harus setelah jam mulai.'; end if;
  if p_peserta is null or p_peserta < 1 or p_peserta > 100000 then raise exception 'DATA: Jumlah peserta tidak valid.'; end if;
  if (select count(*) from public.izin where kontak = p_kontak and status = 'menunggu') >= 5 then
    raise exception 'DATA: Nomor ini masih punya 5 pengajuan yang menunggu. Tunggu jawaban pengurus dulu.';
  end if;

  -- Kunci per tanggal agar dua pengajuan bersamaan tidak lolos bersamaan.
  perform pg_advisory_xact_lock(hashtext('izin:' || p_tanggal::text));
  select * into v_b from public.izin_bentrok(p_area, p_tanggal, p_mulai, p_selesai) limit 1;
  if found then
    raise exception 'BENTROK: % sudah dipakai untuk "%" pukul %–% (%).',
      v_b.area, v_b.kegiatan, to_char(v_b.jam_mulai, 'HH24.MI'), to_char(v_b.jam_selesai, 'HH24.MI'),
      case v_b.status when 'disetujui' then 'sudah disetujui' else 'sedang diajukan' end;
  end if;

  loop
    v_kode := 'IZ-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
    exit when not exists (select 1 from public.izin where kode = v_kode);
  end loop;
  insert into public.izin (kode, nama, kontak, kegiatan, area, tanggal, jam_mulai, jam_selesai, peserta, ket)
  values (v_kode, p_nama, p_kontak, p_kegiatan, p_area, p_tanggal, p_mulai, p_selesai, p_peserta, p_ket);
  return v_kode;
end $$;

-- Jadwal pemakaian lokasi (tanpa data pribadi), untuk ditampilkan di formulir.
create or replace function public.jadwal_izin(p_dari date default null, p_sampai date default null)
returns table (area text, tanggal date, jam_mulai time, jam_selesai time, kegiatan text, status text)
language sql stable security definer set search_path = public as $$
  select i.area, i.tanggal, i.jam_mulai, i.jam_selesai, i.kegiatan, i.status
  from public.izin i
  where i.status in ('menunggu', 'disetujui')
    and i.tanggal >= coalesce(p_dari, (now() at time zone 'Asia/Jakarta')::date)
    and (p_sampai is null or i.tanggal <= p_sampai)
  order by i.tanggal, i.jam_mulai
  limit 300;
$$;

-- Cek status pengajuan dengan kode.
create or replace function public.cek_izin(p_kode text)
returns table (kode text, kegiatan text, area text, tanggal date, jam_mulai time, jam_selesai time, status text, catatan text)
language sql stable security definer set search_path = public as $$
  select i.kode, i.kegiatan, i.area, i.tanggal, i.jam_mulai, i.jam_selesai, i.status, i.catatan
  from public.izin i where i.kode = upper(btrim(p_kode));
$$;

revoke all on function public.ajukan_izin(text, text, text, text, date, time, time, int, text) from public;
revoke all on function public.jadwal_izin(date, date) from public;
revoke all on function public.cek_izin(text) from public;
grant execute on function public.ajukan_izin(text, text, text, text, date, time, time, int, text) to anon, authenticated;
grant execute on function public.jadwal_izin(date, date) to anon, authenticated;
grant execute on function public.cek_izin(text) to anon, authenticated;

-- Saat pengurus mengubah: catat pengubah, dan cegah jadwal bentrok ikut disetujui.
create or replace function public.izin_sebelum_ubah()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_b public.izin;
begin
  new.diubah_pada := now();
  new.diubah_oleh := coalesce(auth.jwt() ->> 'email', new.diubah_oleh);
  if new.status in ('menunggu', 'disetujui')
     and (old.status not in ('menunggu', 'disetujui') or new.tanggal <> old.tanggal or new.area <> old.area
          or new.jam_mulai <> old.jam_mulai or new.jam_selesai <> old.jam_selesai) then
    perform pg_advisory_xact_lock(hashtext('izin:' || new.tanggal::text));
    select * into v_b from public.izin_bentrok(new.area, new.tanggal, new.jam_mulai, new.jam_selesai, new.id) limit 1;
    if found then
      raise exception 'BENTROK: jadwal ini bertabrakan dengan % (%) pukul %–%.',
        v_b.kode, v_b.kegiatan, to_char(v_b.jam_mulai, 'HH24.MI'), to_char(v_b.jam_selesai, 'HH24.MI');
    end if;
  end if;
  return new;
end $$;
drop trigger if exists izin_sebelum_ubah on public.izin;
create trigger izin_sebelum_ubah before update on public.izin
  for each row execute function public.izin_sebelum_ubah();
revoke all on function public.izin_sebelum_ubah() from public, anon, authenticated;
