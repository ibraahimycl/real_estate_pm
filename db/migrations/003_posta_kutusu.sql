-- =====================================================================
-- 003 — POSTA KUTUSU (İLETİŞİM & SMTP YANITLAMA)
-- =====================================================================

create table if not exists posta_mesajlari (
  id          uuid primary key default gen_random_uuid(),
  profil_id   uuid references profiller(id) on delete set null,
  emlak_id    uuid references emlaklar(id) on delete set null,
  ad_soyad    text not null,
  eposta      text not null,
  konu        text,
  icerik      text not null,
  okundu      boolean not null default false,
  yanitlandi  boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists idx_posta_mesajlari_tarih
  on posta_mesajlari (created_at desc);

create table if not exists posta_yanitlari (
  id           uuid primary key default gen_random_uuid(),
  mesaj_id     uuid not null references posta_mesajlari(id) on delete cascade,
  danisman_id  uuid references profiller(id) on delete set null,
  konu         text not null,
  icerik       text not null,
  ek_dosya_adi text,
  created_at   timestamptz not null default now()
);

create index if not exists idx_posta_yanitlari_mesaj
  on posta_yanitlari (mesaj_id, created_at asc);

alter table posta_mesajlari enable row level security;
alter table posta_yanitlari enable row level security;

create policy posta_mesaj_herkes_ekler on posta_mesajlari
  for insert with check (true);

create policy posta_mesaj_yetkili_yonetir on posta_mesajlari
  for all using (yetkili_mi()) with check (yetkili_mi());

create policy posta_yanit_yetkili_yonetir on posta_yanitlari
  for all using (yetkili_mi()) with check (yetkili_mi());
