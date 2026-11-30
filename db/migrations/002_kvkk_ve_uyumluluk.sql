-- =====================================================================
-- MIGRATION 002 — KVKK ONAY GÜNLÜĞÜ, BAŞVURULAR & EİDS/SÖZLEŞME ŞABLONLARI
-- Hedef: Supabase PostgreSQL 15+ (eklemeli, mevcut verileri bozmaz)
-- =====================================================================

-- 1) Versiyonlu Aydınlatma Teyidi, Sözleşme Kabulü ve Açık Rıza Kayıtları
-- KVKK 2026/347 İlke Kararı gereği olay türleri ayrı enum/check ile ayrılır.
create table if not exists onay_kayitlari (
  id                  uuid primary key default gen_random_uuid(),
  profil_id           uuid not null references profiller(id) on delete cascade,
  olay_turu           text not null check (
                        olay_turu in (
                          'aydinlatma_teyidi',
                          'sozlesme_kabulu',
                          'acik_riza',
                          'ticari_ileti_izni'
                        )
                      ),
  belge_kodu          text not null,
  belge_surumu        text not null,
  durum               text not null check (
                        durum in ('okundu', 'kabul_edildi', 'onaylandi', 'geri_cekildi')
                      ),
  ilgili_islem_id     uuid,
  olusturma_zamani    timestamptz not null default now(),
  geri_cekme_zamani   timestamptz
);

create index if not exists idx_onay_profil on onay_kayitlari(profil_id, olusturma_zamani desc);

alter table onay_kayitlari enable row level security;

create policy onay_kendi_veya_yetkili_okur on onay_kayitlari
  for select using (profil_id = aktif_profil_id() or yetkili_mi());

create policy onay_kendi_ekler on onay_kayitlari
  for insert with check (profil_id = aktif_profil_id() or yetkili_mi());

-- 2) KVKK Madde 11 Veri Sahibi Başvuruları
create table if not exists kvkk_basvurulari (
  id               uuid primary key default gen_random_uuid(),
  profil_id        uuid not null references profiller(id) on delete cascade,
  basvuru_turu     text not null check (
                     basvuru_turu in ('erisim', 'duzeltme', 'silme_anonimlestirme')
                   ),
  aciklama         text not null check (char_length(aciklama) between 10 and 600),
  durum            text not null default 'alindi' check (
                     durum in ('alindi', 'inceleniyor', 'sonuclandi', 'reddedildi')
                   ),
  yanit_notu       text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

alter table kvkk_basvurulari enable row level security;

create policy kvkk_basvuru_okur on kvkk_basvurulari
  for select using (profil_id = aktif_profil_id() or yetkili_mi());

create policy kvkk_basvuru_ekler on kvkk_basvurulari
  for insert with check (profil_id = aktif_profil_id());

create policy kvkk_basvuru_yetkili_gunceller on kvkk_basvurulari
  for update using (yetkili_mi()) with check (yetkili_mi());

-- 3) Taşınmaz İktisap ve EİDS Demo Meta Alanları (Opsiyonel Ek Sütunlar)
alter table emlaklar
  add column if not exists iktisap_tarihi date,
  add column if not exists iktisap_sekli text check (
    iktisap_sekli is null or iktisap_sekli in ('satin_alma', 'miras', 'bagis', 'kat_karsiligi', 'diger')
  ),
  add column if not exists iktisap_bedeli numeric(12,2) check (iktisap_bedeli is null or iktisap_bedeli >= 0),
  add column if not exists ada_no text,
  add column if not exists parsel_no text,
  add column if not exists eids_demo_durum text default 'dogrulandi_demo' check (
    eids_demo_durum in ('dogrulandi_demo', 'bekliyor', 'suresi_yaklasiyor', 'suresi_doldu')
  ),
  add column if not exists yetki_bitis_tarihi date;
