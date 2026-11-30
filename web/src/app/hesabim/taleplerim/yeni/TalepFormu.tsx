"use client";

import { useActionState, useState } from "react";
import { talepOlustur, talepOlusturDanisman } from "@/modules/talep/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import {
  Alan,
  Girdi,
  MetinAlani,
  OnayKutusu,
  Secim,
} from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";
import { Kart, KartGovde } from "@/components/ui/Kart";
import { EMLAK_TURU, ISLEM_TURU, secenekler } from "@/lib/etiketler";
import { ODA_ON_TANIMLI } from "@/lib/oda";
import { TURKIYE_ILLERI } from "@/lib/turkiye";
import { ilIlceleri } from "@/lib/turkiyeIlceler";

const ILK_DURUM: Awaited<ReturnType<typeof talepOlustur>> = BOS_SONUC;

export function TalepFormu({
  profilId,
  adSoyad,
  telefon,
  eposta,
}: {
  profilId?: string;
  adSoyad?: string;
  telefon?: string;
  eposta?: string;
}) {
  const [durum, eylem] = useActionState(
    profilId ? talepOlusturDanisman : talepOlustur,
    ILK_DURUM,
  );
  const { girisler } = durum;
  const h = durum.alanHatalari;
  const odaHatasi = Object.entries(h ?? {}).find(([alan]) => alan.startsWith("oda_sayilari."))?.[1];
  function deger(ad: string, varsayilan = "") {
    const giris = girisler?.get(ad);
    return typeof giris === "string" ? giris : varsayilan;
  }
  const [seciliIl, setSeciliIl] = useState(() => deger("il"));
  const [seciliIlce, setSeciliIlce] = useState(() => deger("ilce"));
  const ilceListesi = ilIlceleri(seciliIl);

  if (durum.basarili) {
    return (
      <Uyari tur="basari" baslik="Talebiniz kaydedildi">
        {durum.mesaj}
      </Uyari>
    );
  }

  return (
    <form key={durum.deneme ?? 0} action={eylem} className="space-y-5">
      {profilId && <input type="hidden" name="profil_id" value={profilId} />}
      {durum.mesaj && (
        <div tabIndex={-1} ref={(ozet) => ozet?.focus()}>
          <Uyari tur="hata">{durum.mesaj}</Uyari>
        </div>
      )}

      <Kart>
        <KartGovde className="space-y-4">
          <h2 className="font-semibold text-metin">{profilId ? "Müşteri iletişimi" : "İletişim bilgileriniz"}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Alan etiket="Ad Soyad" htmlFor="ad_soyad" zorunlu hata={h?.ad_soyad}>
              <Girdi id="ad_soyad" name="ad_soyad" defaultValue={deger("ad_soyad", adSoyad)}
                autoComplete={profilId ? "off" : "name"}
                hatali={Boolean(h?.ad_soyad)} required />
            </Alan>
            <Alan etiket="Telefon" htmlFor="telefon" zorunlu hata={h?.telefon}>
              <Girdi id="telefon" name="telefon" type="tel" inputMode="numeric" maxLength={11}
                placeholder="05321234567" defaultValue={deger("telefon", telefon)}
                autoComplete={profilId ? "off" : "tel"}
                hatali={Boolean(h?.telefon)} required />
            </Alan>
            <Alan etiket="E-posta" htmlFor="eposta" hata={h?.eposta}>
              <Girdi id="eposta" name="eposta" type="email"
                defaultValue={deger("eposta", eposta)} autoComplete={profilId ? "off" : "email"}
                hatali={Boolean(h?.eposta)} />
            </Alan>
          </div>
        </KartGovde>
      </Kart>

      <Kart>
        <KartGovde className="space-y-4">
          <h2 className="font-semibold text-metin">Aranan emlak</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Alan etiket="İşlem Türü" htmlFor="islem_turu" zorunlu hata={h?.islem_turu}>
              <Secim id="islem_turu" name="islem_turu" defaultValue={deger("islem_turu", "kiralik")}
                hatali={Boolean(h?.islem_turu)}>
                {secenekler(ISLEM_TURU).map((s) => (
                  <option key={s.deger} value={s.deger}>{s.etiket}</option>
                ))}
              </Secim>
            </Alan>
            <Alan etiket="Emlak Türü" htmlFor="emlak_turu" hata={h?.emlak_turu}>
              <Secim id="emlak_turu" name="emlak_turu" defaultValue={deger("emlak_turu")}
                hatali={Boolean(h?.emlak_turu)}>
                <option value="">Fark etmez</option>
                {secenekler(EMLAK_TURU).map((s) => (
                  <option key={s.deger} value={s.deger}>{s.etiket}</option>
                ))}
              </Secim>
            </Alan>
            <Alan etiket="İl" htmlFor="il" hata={h?.il}>
              <Secim
                id="il"
                name="il"
                value={seciliIl}
                onChange={(e) => {
                  setSeciliIl(e.target.value);
                  setSeciliIlce("");
                }}
                hatali={Boolean(h?.il)}
              >
                <option value="">Tüm Türkiye (Fark etmez)</option>
                {TURKIYE_ILLERI.map((ilAdi) => (
                  <option key={ilAdi} value={ilAdi}>
                    {ilAdi}
                  </option>
                ))}
              </Secim>
            </Alan>
            <Alan etiket="İlçe" htmlFor="ilce" hata={h?.ilce}>
              {ilceListesi.length > 0 ? (
                <Secim
                  id="ilce"
                  name="ilce"
                  value={seciliIlce}
                  onChange={(e) => setSeciliIlce(e.target.value)}
                  hatali={Boolean(h?.ilce)}
                >
                  <option value="">Tüm İlçeler ({ilceListesi.length})</option>
                  {ilceListesi.map((ilceAdi) => (
                    <option key={ilceAdi} value={ilceAdi}>
                      {ilceAdi}
                    </option>
                  ))}
                </Secim>
              ) : (
                <Girdi
                  id="ilce"
                  name="ilce"
                  placeholder="Önce il seçin veya yazın"
                  value={seciliIlce}
                  onChange={(e) => setSeciliIlce(e.target.value)}
                  hatali={Boolean(h?.ilce)}
                />
              )}
            </Alan>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Alan etiket="Alt Bütçe (TL)" htmlFor="min_fiyat" hata={h?.min_fiyat}>
              <Girdi id="min_fiyat" name="min_fiyat" type="number" min="0" step="any" defaultValue={deger("min_fiyat")}
                hatali={Boolean(h?.min_fiyat)} />
            </Alan>
            <Alan etiket="Üst Bütçe (TL)" htmlFor="max_fiyat" hata={h?.max_fiyat}>
              <Girdi id="max_fiyat" name="max_fiyat" type="number" min="0" step="any" defaultValue={deger("max_fiyat")}
                hatali={Boolean(h?.max_fiyat)} />
            </Alan>
          </div>

          <fieldset>
            <legend className="mb-2 block text-sm font-medium text-metin">
              Oda Sayısı
            </legend>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {ODA_ON_TANIMLI.map((o) => (
                <OnayKutusu key={o} etiket={o} name="oda" value={o} defaultChecked={girisler?.getAll("oda").includes(o)} />
              ))}
            </div>
            <div className="mt-3 max-w-xs">
              <p className="mb-2 text-xs text-metin-ikincil">Listede olmayan oda planını girin.</p>
              <div className="grid grid-cols-2 gap-3">
                <Alan etiket="Oda" htmlFor="oda_n">
                  <Girdi id="oda_n" name="oda_n" type="number" min="1" max="99" defaultValue={deger("oda_n")} />
                </Alan>
                <Alan etiket="Salon" htmlFor="salon_n">
                  <Girdi id="salon_n" name="salon_n" type="number" min="0" max="99" defaultValue={deger("salon_n")} />
                </Alan>
              </div>
            </div>
            {odaHatasi && <p role="alert" className="mt-2 text-sm text-hata-600">{odaHatasi}</p>}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Alan etiket="En Az Alan (m²)" htmlFor="min_m2" hata={h?.min_m2}>
              <Girdi id="min_m2" name="min_m2" type="number" min="1" defaultValue={deger("min_m2")}
                hatali={Boolean(h?.min_m2)} />
            </Alan>
            <Alan etiket="En Fazla Bina Yaşı" htmlFor="max_bina_yasi" hata={h?.max_bina_yasi}>
              <Girdi id="max_bina_yasi" name="max_bina_yasi" type="number" min="0" defaultValue={deger("max_bina_yasi")}
                hatali={Boolean(h?.max_bina_yasi)} />
            </Alan>
          </div>

          <fieldset>
            <legend className="mb-2 block text-sm font-medium text-metin">
              Olmazsa Olmaz Şartlar
            </legend>
            <div className="space-y-1.5">
              <OnayKutusu etiket="Asansör olmalı" name="asansor_sart" defaultChecked={girisler?.has("asansor_sart")} />
              <OnayKutusu etiket="Otopark olmalı" name="otopark_sart" defaultChecked={girisler?.has("otopark_sart")} />
              <OnayKutusu etiket="Eşyalı olmalı" name="esyali_sart" defaultChecked={girisler?.has("esyali_sart")} />
            </div>
          </fieldset>

          <Alan etiket="Ek notlar" htmlFor="notlar" hata={h?.notlar}>
            <MetinAlani id="notlar" name="notlar" rows={3} defaultValue={deger("notlar")}
              placeholder="Örn: Okula yürüme mesafesinde olsun, güney cepheli tercih ederim."
              hatali={Boolean(h?.notlar)} />
          </Alan>
        </KartGovde>
      </Kart>

      <Kart>
        <KartGovde className="space-y-3">
          <OnayKutusu
            etiket={profilId ? "Müşteri, eşleşen ilanlar için bildirim almayı kabul etti." : "Aramama uyan ilanlar için bildirim almak istiyorum."}
            name="bildirim_izni"
            defaultChecked={girisler ? girisler.has("bildirim_izni") : !profilId}
          />
          {!profilId && (
            <p className="text-xs text-metin-silik">
              Bildirim tercihinizi Taleplerim sayfasından değiştirebilirsiniz.
            </p>
          )}
        </KartGovde>
      </Kart>

      <div className="flex justify-end">
        <GonderButonu>Talebi kaydet</GonderButonu>
      </div>
    </form>
  );
}
