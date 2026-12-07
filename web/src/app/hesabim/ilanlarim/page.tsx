import Link from "next/link";
import type { Metadata } from "next";
import { Check, CheckCheck } from "lucide-react";
import { gerektirGiris, emlakciMi } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { ilanEtkilesimi } from "@/modules/emlak/queries";
import {
  ilanBildirimiOkunmamisMi,
  okunanIlanlariGetir,
} from "@/modules/emlak/bildirim";
import {
  ilanBildirimiOkunduIsaretle,
  tumIlanBildirimleriniOku,
} from "@/modules/emlak/bildirimActions";
import { Kart, KartGovde } from "@/components/ui/Kart";
import { Rozet, durumTonu } from "@/components/ui/Rozet";
import { BosDurum } from "@/components/ui/BosDurum";
import { Uyari } from "@/components/ui/Uyari";
import { BagButon, Buton } from "@/components/ui/Buton";
import { EMLAK_DURUMU, EMLAK_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { para, sayi, tarih } from "@/lib/bicim";
import type { Emlak } from "@/types/database";

export const metadata: Metadata = { title: "İlanlarım" };

/**
 * İlan sahibinin görünümü.
 *
 * Sahip, ilanını DÜZENLEYEMEZ — ilan metni ve fiyatı emlak danışmanının
 * sorumluluğundadır. Burada yalnızca ilanının ne kadar ilgi gördüğü
 * (görüntülenme, kaydedilme, randevu) okunur biçimde gösterilir.
 * Bu kısıt uygulamada değil, veri tabanı RLS politikalarında tanımlıdır.
 */
export default async function IlanlarimSayfasi({
  searchParams,
}: PageProps<"/hesabim/ilanlarim">) {
  const profil = await gerektirGiris("/hesabim/ilanlarim");
  // Emlakçı kendi girdiği ilanı onaylamak zorunda kalmasın: panelden girilen
  // ilan doğrudan yayına girer, müşterinin ilanını ise danışman onaylar.
  const ilanVerYolu = emlakciMi(profil)
    ? "/panel/emlaklar/yeni"
    : "/hesabim/ilanlarim/yeni";

  const sp = await searchParams;
  const supabase = await sunucuIstemcisi();

  const [{ data }, okunanlar] = await Promise.all([
    supabase
      .from("emlaklar")
      .select("*")
      .eq("sahip_profil_id", profil.id)
      .order("created_at", { ascending: false }),
    okunanIlanlariGetir(profil.id),
  ]);

  const ilanlar = (data ?? []) as Emlak[];
  const okunmamisIlanSayisi = ilanlar.filter((i) =>
    ilanBildirimiOkunmamisMi(i, okunanlar),
  ).length;
  const etkilesimler = await Promise.all(
    ilanlar.map((i) => ilanEtkilesimi(i.id)),
  );

  const toplam = etkilesimler.reduce(
    (t, e) => ({
      goruntulenme: t.goruntulenme + e.goruntulenme,
      favori: t.favori + e.favori,
      randevu: t.randevu + e.randevu,
    }),
    { goruntulenme: 0, favori: 0, randevu: 0 },
  );

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-metin">İlanlarım</h1>
          <p className="mt-1 text-sm text-metin-ikincil">
            Emlak ofisine verdiğiniz mülklerin onay durumu ve ilan performansı.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {okunmamisIlanSayisi > 0 && (
            <form action={tumIlanBildirimleriniOku}>
              <Buton type="submit" gorunum="ikincil" boyut="sm">
                <CheckCheck className="size-4" />
                Tümünü okundu işaretle
              </Buton>
            </form>
          )}
          <BagButon href={ilanVerYolu}>Yeni İlan Oluştur</BagButon>
        </div>
      </div>

      {sp.kayit === "onaya-gonderildi" && (
        <div className="mb-5">
          <Uyari tur="basari" baslik="İlan talebiniz alındı.">
            Mülk bilgileriniz emlak danışmanının onayına gönderildi. Onay
            verildiğinde ilanınız site kataloğunda yayınlanacaktır.
          </Uyari>
        </div>
      )}

      {ilanlar.length === 0 ? (
        <Kart>
          <BosDurum
            baslik="Adınıza kayıtlı ilan yok"
            aciklama="Satmak veya kiralamak istediğiniz mülk için yeni ilan oluşturup emlakçı onayına gönderebilirsiniz."
            eylem={
              <BagButon href={ilanVerYolu}>
                Yeni İlan Oluştur
              </BagButon>
            }
          />
        </Kart>
      ) : (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-3">
            {[
              { etiket: "Toplam görüntülenme", deger: toplam.goruntulenme },
              { etiket: "Toplam kaydedilme", deger: toplam.favori },
              { etiket: "Toplam randevu talebi", deger: toplam.randevu },
            ].map((k) => (
              <div
                key={k.etiket}
                className="rounded-kart border border-cizgi bg-yuzey p-4"
              >
                <p className="text-xs text-metin-ikincil">{k.etiket}</p>
                <p className="mt-1.5 text-2xl font-semibold leading-none text-metin">
                  {sayi(k.deger)}
                </p>
              </div>
            ))}
          </div>

          <ul className="space-y-3">
            {ilanlar.map((ilan, i) => {
              const e = etkilesimler[i];
              const onayBekliyor = ilan.durum === "pasif" && !ilan.danisman_id;
              const yayinda = ilan.durum === "aktif" || ilan.durum === "rezerve";
              const okunmamisBildirim = ilanBildirimiOkunmamisMi(ilan, okunanlar);

              return (
                <li key={ilan.id}>
                  <Kart className={okunmamisBildirim ? "border-marka-300" : ""}>
                    <KartGovde>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {yayinda ? (
                              <Link
                                href={`/ilan/${ilan.id}`}
                                className="font-medium text-metin hover:text-marka-600"
                              >
                                {ilan.baslik}
                              </Link>
                            ) : (
                              <span className="font-medium text-metin">
                                {ilan.baslik}
                              </span>
                            )}
                            {okunmamisBildirim && <Rozet ton="vurgu">Yeni</Rozet>}
                          </div>
                          <p className="rakam mt-0.5 text-xs text-metin-silik">
                            İlan #{ilan.ilan_no} · {ISLEM_TURU[ilan.islem_turu]}{" "}
                            · {EMLAK_TURU[ilan.emlak_turu]} ·{" "}
                            {onayBekliyor
                              ? "Emlak danışmanı onayı bekleniyor"
                              : `${tarih(ilan.yayin_tarihi)} tarihinde yayınlandı`}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 text-right">
                          <p className="rakam font-semibold text-metin">
                            {para(ilan.fiyat)}
                          </p>
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <Rozet
                              ton={onayBekliyor ? "uyari" : durumTonu(ilan.durum)}
                            >
                              {onayBekliyor
                                ? "Onay Bekliyor"
                                : EMLAK_DURUMU[ilan.durum]}
                            </Rozet>
                            {okunmamisBildirim && (
                              <form action={ilanBildirimiOkunduIsaretle}>
                                <input type="hidden" name="ilan_id" value={ilan.id} />
                                <input
                                  type="hidden"
                                  name="guncelleme"
                                  value={ilan.updated_at}
                                />
                                <button
                                  type="submit"
                                  className="inline-flex items-center gap-1 rounded-lg border border-cizgi bg-white px-2.5 py-1 text-xs font-medium text-metin-ikincil hover:border-metin hover:text-metin transition-colors cursor-pointer"
                                >
                                  <Check className="size-3.5" />
                                  Okundu işaretle
                                </button>
                              </form>
                            )}
                          </div>
                        </div>
                      </div>

                      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-cizgi pt-4 text-center">
                        {[
                          { etiket: "Görüntülenme", deger: e.goruntulenme },
                          { etiket: "Kaydedilme", deger: e.favori },
                          { etiket: "Randevu talebi", deger: e.randevu },
                        ].map((k) => (
                          <div key={k.etiket}>
                            <dd className="text-xl font-semibold text-metin">
                              {sayi(k.deger)}
                            </dd>
                            <dt className="text-[11px] text-metin-silik">
                              {k.etiket}
                            </dt>
                          </div>
                        ))}
                      </dl>
                    </KartGovde>
                  </Kart>
                </li>
              );
            })}
          </ul>

          <div className="mt-5">
            <Uyari tur="bilgi">
              İlan metni, fiyat ve fotoğraflar emlak danışmanınız tarafından
              yönetilir. Değişiklik için ofisle iletişime geçebilirsiniz.
            </Uyari>
          </div>
        </>
      )}
    </>
  );
}
