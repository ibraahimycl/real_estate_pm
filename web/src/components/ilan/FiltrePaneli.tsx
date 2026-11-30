import { Alan, Girdi, OnayKutusu, Secim } from "@/components/ui/Alanlar";
import { BagButon, Buton } from "@/components/ui/Buton";
import { EMLAK_TURU, ISLEM_TURU, secenekler } from "@/lib/etiketler";
import { ODA_ON_TANIMLI } from "@/lib/oda";
import { TURKIYE_ILLERI } from "@/lib/turkiye";
import { para } from "@/lib/bicim";
import { butceGecerli, type AramaFiltresi } from "@/modules/arama/schema";

const SIRALAMA = {
  yeni: "En yeni ilanlar",
  fiyat_artan: "Fiyat (artan)",
  fiyat_azalan: "Fiyat (azalan)",
  m2_azalan: "Alan (büyükten küçüğe)",
};

/** Public and office searches share the same GET fields and URL filters. */
export function FiltrePaneli({
  filtre,
  iller,
  ilceler,
  hedef = "/",
}: {
  filtre: AramaFiltresi;
  iller: string[];
  ilceler: string[];
  hedef?: string;
}) {
  const butceHatali = !butceGecerli(filtre);
  const odaSecenekleri = [...new Set([...ODA_ON_TANIMLI, ...(filtre.oda_sayilari ?? [])])];
  const ilSecenekleri = Array.from(
    new Set([...TURKIYE_ILLERI, ...iller, ...(filtre.il ? [filtre.il] : [])]),
  ).sort((a, b) => a.localeCompare(b, "tr"));
  const ilceSecenekleri = filtre.ilce && !ilceler.includes(filtre.ilce) ? [filtre.ilce, ...ilceler] : ilceler;
  const ozet = [
    filtre.islem_turu && ISLEM_TURU[filtre.islem_turu],
    filtre.emlak_turu && EMLAK_TURU[filtre.emlak_turu],
    [filtre.il, filtre.ilce].filter(Boolean).join(" / "),
    filtre.min_fiyat != null && `En az ${para(filtre.min_fiyat)}`,
    filtre.max_fiyat != null && `En çok ${para(filtre.max_fiyat)}`,
    filtre.oda_sayilari?.join(", "),
    filtre.min_m2 != null && `En az ${filtre.min_m2} m²`,
    filtre.max_bina_yasi != null && `En çok ${filtre.max_bina_yasi} yaş`,
    filtre.asansor && "Asansör",
    filtre.otopark && "Otopark",
    filtre.esyali && "Eşyalı",
    filtre.site_icinde && "Site içinde",
    filtre.krediye_uygun && "Krediye uygun",
    filtre.siralama && filtre.siralama !== "yeni" && SIRALAMA[filtre.siralama],
  ].filter(Boolean).join(" · ");

  return (
    <div className="space-y-2">
      <details open={butceHatali || undefined} className="group/filtre rounded-kart border border-cizgi bg-yuzey">
        <summary className="min-h-11 cursor-pointer rounded-kart px-4 py-3 text-sm font-semibold text-metin hover:bg-yuzey-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marka-600">
          Filtreler ve sıralama
        </summary>
        <form action={hedef} className="hidden space-y-4 border-t border-cizgi px-4 py-4 group-open/filtre:block sm:px-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="grid grid-cols-2 gap-3">
              <Alan etiket="İşlem türü" htmlFor="islem">
                <Secim id="islem" name="islem" defaultValue={filtre.islem_turu ?? ""}>
                  <option value="">Tümü</option>
                  {secenekler(ISLEM_TURU).map(({ deger, etiket }) => (
                    <option key={deger} value={deger}>{etiket}</option>
                  ))}
                </Secim>
              </Alan>
              <Alan etiket="Emlak türü" htmlFor="tur">
                <Secim id="tur" name="tur" defaultValue={filtre.emlak_turu ?? ""}>
                  <option value="">Tümü</option>
                  {secenekler(EMLAK_TURU).map(({ deger, etiket }) => (
                    <option key={deger} value={deger}>{etiket}</option>
                  ))}
                </Secim>
              </Alan>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Alan etiket="İl" htmlFor="il">
                <Secim id="il" name="il" defaultValue={filtre.il ?? ""}>
                  <option value="">Tümü</option>
                  {ilSecenekleri.map((i) => <option key={i} value={i}>{i}</option>)}
                </Secim>
              </Alan>
              <Alan etiket="İlçe" htmlFor="ilce">
                <Secim id="ilce" name="ilce" defaultValue={filtre.ilce ?? ""}>
                  <option value="">Tümü</option>
                  {ilceSecenekleri.map((i) => <option key={i} value={i}>{i}</option>)}
                </Secim>
              </Alan>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Alan etiket="En az fiyat (TL)" htmlFor="min_fiyat">
                <Girdi id="min_fiyat" name="min_fiyat" type="number" min="0" step="any"
                  defaultValue={filtre.min_fiyat ?? ""} />
              </Alan>
              <Alan etiket="En çok fiyat (TL)" htmlFor="max_fiyat">
                <Girdi id="max_fiyat" name="max_fiyat" type="number" min="0" step="any"
                  defaultValue={filtre.max_fiyat ?? ""}
                  hatali={butceHatali}
                  aria-describedby={butceHatali ? "arama-butce-hatasi" : undefined} />
              </Alan>
              {butceHatali && (
                <p id="arama-butce-hatasi" role="alert" className="col-span-2 text-sm text-hata-600">
                  En çok fiyat, en az fiyattan düşük olamaz.
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 border-t border-cizgi pt-4 sm:grid-cols-2 xl:grid-cols-3">
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-metin">Oda düzeni</legend>
              <div className="grid grid-cols-3 gap-1.5">
                {odaSecenekleri.map((oda) => (
                  <OnayKutusu
                    key={oda}
                    etiket={oda}
                    name="oda"
                    value={oda}
                    defaultChecked={filtre.oda_sayilari?.includes(oda)}
                    className="min-h-7 text-xs"
                  />
                ))}
              </div>
              <div className="mt-3 rounded-md border border-cizgi bg-yuzey-alt p-3">
                <p className="mb-2 text-xs text-metin-ikincil">Başka bir oda düzeni ekleyin.</p>
                <div className="flex items-end gap-2">
                  <label className="min-w-0 flex-1">
                    <span className="mb-1 block text-xs text-metin-ikincil">Oda</span>
                    <Girdi name="oda_n" type="number" min="1" max="99" placeholder="7" />
                  </label>
                  <span aria-hidden="true" className="pb-2 text-metin-ikincil">+</span>
                  <label className="min-w-0 flex-1">
                    <span className="mb-1 block text-xs text-metin-ikincil">Salon</span>
                    <Girdi name="salon_n" type="number" min="0" max="99" placeholder="3" />
                  </label>
                </div>
              </div>
            </fieldset>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Alan etiket="En az brüt alan (m²)" htmlFor="min_m2">
                  <Girdi id="min_m2" name="min_m2" type="number" min="0"
                    defaultValue={filtre.min_m2 ?? ""} />
                </Alan>
                <Alan etiket="En çok bina yaşı" htmlFor="max_bina_yasi">
                  <Girdi id="max_bina_yasi" name="max_bina_yasi" type="number" min="0"
                    defaultValue={filtre.max_bina_yasi ?? ""} />
                </Alan>
              </div>
              <Alan etiket="Sıralama" htmlFor="sirala">
                <Secim id="sirala" name="sirala" defaultValue={filtre.siralama ?? "yeni"}>
                  {Object.entries(SIRALAMA).map(([deger, etiket]) => (
                    <option key={deger} value={deger}>{etiket}</option>
                  ))}
                </Secim>
              </Alan>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-metin">Özellikler</legend>
              <div className="grid grid-cols-2 gap-1.5">
                <OnayKutusu etiket="Asansör" name="asansor" value="1" defaultChecked={filtre.asansor} />
                <OnayKutusu etiket="Otopark" name="otopark" value="1" defaultChecked={filtre.otopark} />
                <OnayKutusu etiket="Eşyalı" name="esyali" value="1" defaultChecked={filtre.esyali} />
                <OnayKutusu etiket="Site içinde" name="site_icinde" value="1" defaultChecked={filtre.site_icinde} />
                <OnayKutusu etiket="Krediye uygun" name="krediye_uygun" value="1" defaultChecked={filtre.krediye_uygun} />
              </div>
            </fieldset>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-cizgi pt-4">
            <BagButon href={hedef} gorunum="sessiz">Temizle</BagButon>
            <Buton type="submit">Sonuçları göster</Buton>
          </div>
        </form>
      </details>
      {ozet && (
        <p className="px-1 text-sm text-metin-ikincil wrap-anywhere">
          <span className="sr-only">Uygulanan filtreler: </span>{ozet}
        </p>
      )}
    </div>
  );
}
