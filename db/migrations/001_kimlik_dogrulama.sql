-- =====================================================================
-- 001 — KİMLİK NUMARASI DOĞRULAMA ALGORİTMALARI
-- Tarih: 29.11.2026
--
-- Neden: TCKN ve vergi kimlik numarası (VKN) yalnızca belirli uzunlukta
-- rakam dizileri değildir; son hane(ler)i önceki hanelerden hesaplanan bir
-- sağlama değeridir. Önceki kısıtlar sadece uzunluk kontrol ediyordu, bu da
-- "12345678901" gibi uydurma numaraların kaydedilmesine izin veriyordu.
--
-- Aynı kurallar uygulamada da tanımlıdır: web/src/lib/kimlik.ts
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Doğrulama fonksiyonları
-- IMMUTABLE olmaları gerekir; CHECK kısıtı yalnızca değişmez fonksiyon
-- çağırabilir.
-- ---------------------------------------------------------------------

create or replace function tckn_gecerli(deger text)
returns boolean language plpgsql immutable as $$
declare
  h   int[];
  i   int;
  tek int := 0;
  cft int := 0;
  ilk_on int := 0;
begin
  if deger is null then return true; end if;              -- NULL serbest
  if deger !~ '^[1-9][0-9]{10}$' then return false; end if;

  for i in 1..11 loop
    h[i] := substr(deger, i, 1)::int;
  end loop;

  tek := h[1] + h[3] + h[5] + h[7] + h[9];
  cft := h[2] + h[4] + h[6] + h[8];

  -- 10. hane: (tek toplamı × 7 − çift toplamı) mod 10
  if ((tek * 7 - cft) % 10 + 10) % 10 <> h[10] then
    return false;
  end if;

  for i in 1..10 loop
    ilk_on := ilk_on + h[i];
  end loop;

  -- 11. hane: ilk on hanenin toplamının mod 10'u
  return ilk_on % 10 = h[11];
end $$;

create or replace function vkn_gecerli(deger text)
returns boolean language plpgsql immutable as $$
declare
  h       int[];
  i       int;
  gecici  int;
  basamak int;
  toplam  int := 0;
begin
  if deger is null then return true; end if;
  if deger !~ '^[0-9]{10}$' then return false; end if;

  for i in 1..10 loop
    h[i] := substr(deger, i, 1)::int;
  end loop;

  for i in 1..9 loop
    gecici := (h[i] + (10 - i)) % 10;
    if gecici <> 0 then
      basamak := (gecici * (2 ^ (10 - i))::int) % 9;
      toplam  := toplam + case when basamak = 0 then 9 else basamak end;
    end if;
  end loop;

  return (10 - (toplam % 10)) % 10 = h[10];
end $$;

comment on function tckn_gecerli(text) is
  'T.C. Kimlik Numarası sağlama doğrulaması. NULL değer geçerli sayılır.';
comment on function vkn_gecerli(text) is
  'Vergi Kimlik Numarası (10 hane) sağlama doğrulaması. NULL geçerli sayılır.';

-- ---------------------------------------------------------------------
-- 2) Mevcut veriyi düzelt
-- Kısıtlar eklenmeden ÖNCE çalışmalıdır; aksi halde kısıt eklenemez.
-- Numaralar ilk dokuz hane korunarak, doğru sağlama haneleriyle yeniden
-- üretilmiştir. Çakışanlarda önek bir artırılmıştır.
-- ---------------------------------------------------------------------
update profiller set tckn = '23456789060' where id = 'b0000000-0000-4000-8000-000000000012';  -- Mehmet Kaya (23456789013)
update profiller set tckn = '34567890170' where id = 'b0000000-0000-4000-8000-000000000013';  -- Fatma Şahin (34567890124)
update profiller set tckn = '45678901280' where id = 'b0000000-0000-4000-8000-000000000014';  -- Ali Yıldız (45678901235)
update profiller set tckn = '56789012390' where id = 'b0000000-0000-4000-8000-000000000015';  -- Zeynep Arslan (56789012346)
update profiller set tckn = '78901234510' where id = 'b0000000-0000-4000-8000-000000000022';  -- Elif Koç (78901234568)
update profiller set tckn = '10000000078' where id = 'b0000000-0000-4000-8000-000000000001';  -- Erdal Türk (10000000002)
update profiller set tckn = '12345678950' where id = 'b0000000-0000-4000-8000-000000000011';  -- Ayşe Demir (12345678902)
update profiller set tckn = '67890123400' where id = 'b0000000-0000-4000-8000-000000000021';  -- İbrahim Yücel (67890123457)
update profiller set tckn = '10000000146' where id = 'b0000000-0000-4000-8000-000000000002';  -- Beyzanur Gürpınar (10000000003)
update profiller set tckn = '89012345620' where id = 'b0000000-0000-4000-8000-000000000023';  -- Fatih Enes Şenol (89012345679)
update profiller set tckn = '10000000214' where id = 'b0000000-0000-4000-8000-000000000003';  -- Fatih Enes Şenol (10000000004)
update profiller set tckn = '10000000382' where id = 'b0000000-0000-4000-8000-000000000004';  -- İbrahim Yücel (10000000005)

-- ---------------------------------------------------------------------
-- 3) Kısıtları algoritmik doğrulamayla değiştir
-- ---------------------------------------------------------------------
alter table profiller drop constraint if exists profiller_tckn_check;
alter table profiller add constraint profiller_tckn_check
  check (tckn_gecerli(tckn));

alter table ofis drop constraint if exists ofis_vergi_no_check;
alter table ofis add constraint ofis_vergi_no_check
  check (
    -- Şahıs işletmelerinde vergi numarası yerine TCKN kullanılabilir.
    vergi_no is null or vkn_gecerli(vergi_no) or tckn_gecerli(vergi_no)
  );
