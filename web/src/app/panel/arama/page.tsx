import Link from "next/link";
import type { Metadata } from "next";
import {
  aramayiLogla,
  ilanlariAra,
  konumSecenekleri,
} from "@/modules/arama/queries";
import { filtreDolu, filtreParametreleri, filtreyiOku } from "@/modules/arama/schema";
import { oturumProfili } from "@/lib/auth";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { FiltrePaneli } from "@/components/ilan/FiltrePaneli";
import { Kart, KartBaslik } from "@/components/ui/Kart";
import { BosDurum } from "@/components/ui/BosDurum";
import { Sayfalama } from "@/components/ui/Sayfalama";
import { Tablo, TabloSarmal, Td, Th, Tr } from "@/components/ui/Tablo";
import { BagButon } from "@/components/ui/Buton";
import { Uyari } from "@/components/ui/Uyari";
import { EMLAK_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { para } from "@/lib/bicim";

export const metadata: Metadata = { title: "Emlak Arama" };

/**
 * Modül 4 — Emlakçı arama ekranı.
 * Alıcı müşterinin talepleri kriter olarak girilir, uygun kayıtlar
 * sorgulanır ve her kayıt için yazıcı çıktısı alınabilir.
 */
export default async function PanelAramaSayfasi({
  searchParams,
}: PageProps<"/panel/arama">) {
  const sp = await searchParams;
  const filtre = filtreyiOku(sp);
  const aramaYapildi = filtreDolu(filtre);

  const [sonuc, konumlar, profil] = await Promise.all([
    ilanlariAra(filtre),
    konumSecenekleri(),
    oturumProfili(),
  ]);

  if (aramaYapildi && !sonuc.hata) {
    await aramayiLogla(filtre, sonuc.toplam, profil?.id ?? null);
  }

  const sorgu = filtreParametreleri(sp).toString();
  const ciktiYolu = sorgu ? `/panel/arama/cikti?${sorgu}` : "/panel/arama/cikti";

  return (
    <>
      <SayfaBasligi baslik="Emlak arama" />
      <div className="space-y-4">
        <FiltrePaneli
          key={sorgu}
          filtre={filtre}
          iller={konumlar.iller}
          ilceler={konumlar.ilceler}
          hedef="/panel/arama"
        />

        {sonuc.hata === "baglanti" && (
          <Uyari tur="hata" baslik="Portföy yüklenemedi">
            Sayfayı yenileyip tekrar deneyin. Filtreleriniz korunur.
          </Uyari>
        )}

        {!sonuc.hata && (
          <Kart>
            <KartBaslik
              baslik={`${sonuc.toplam} ilan`}
              eylem={
                sonuc.toplam > 0 ? (
                  <BagButon href={ciktiYolu} gorunum="ikincil" boyut="sm">
                    Listeyi yazdır / PDF
                  </BagButon>
                ) : undefined
              }
            />

            {sonuc.ilanlar.length === 0 ? (
              <BosDurum
                baslik={aramaYapildi ? "Filtrelerinize uygun ilan bulunamadı" : "Yayında ilan yok"}
                aciklama={aramaYapildi
                  ? "Fiyat aralığını genişletmeyi veya konum filtresini kaldırmayı deneyin."
                  : "Yeni ilanlar yayına alındığında burada listelenir."}
                eylem={
                  aramaYapildi ? (
                    <div className="flex flex-wrap justify-center gap-2">
                      <BagButon href="/panel/arama" gorunum="ikincil">Filtreleri temizle</BagButon>
                      <BagButon href="/panel/talepler" gorunum="sessiz">Müşteri talepleri</BagButon>
                      <BagButon href="/panel/talep-analizi" gorunum="sessiz">Talep analizi</BagButon>
                    </div>
                  ) : (
                    <BagButon href="/panel/emlaklar/yeni">İlan ekle</BagButon>
                  )
                }
              />
            ) : (
              <>
                <TabloSarmal>
                  <Tablo>
                    <thead>
                      <tr>
                        <Th>İlan No</Th>
                        <Th>Başlık</Th>
                        <Th>Konum</Th>
                        <Th>Nitelik</Th>
                        <Th sagaYasli>Fiyat</Th>
                        <Th sagaYasli>Çıktı</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {sonuc.ilanlar.map((ilan) => (
                        <Tr key={ilan.id}>
                          <Td className="rakam">{ilan.ilan_no}</Td>
                          <Td>
                            <Link
                              href={`/panel/emlaklar/${ilan.id}`}
                              className="font-medium text-metin hover:text-marka-600"
                            >
                              {ilan.baslik}
                            </Link>
                            <p className="text-xs text-metin-silik">
                              {ISLEM_TURU[ilan.islem_turu]} ·{" "}
                              {EMLAK_TURU[ilan.emlak_turu]}
                            </p>
                          </Td>
                          <Td className="whitespace-nowrap text-metin-ikincil">
                            {ilan.ilce}
                          </Td>
                          <Td className="rakam whitespace-nowrap text-metin-ikincil">
                            {ilan.oda_sayisi} · {ilan.m2_brut} m²
                          </Td>
                          <Td sagaYasli className="rakam font-medium whitespace-nowrap">
                            {para(ilan.fiyat)}
                          </Td>
                          <Td sagaYasli>
                            <BagButon
                              href={`/panel/emlaklar/${ilan.id}/cikti`}
                              gorunum="ikincil"
                              boyut="sm"
                            >
                              Yazdır
                            </BagButon>
                          </Td>
                        </Tr>
                      ))}
                    </tbody>
                  </Tablo>
                </TabloSarmal>
                <Sayfalama
                  sayfa={sonuc.sayfa}
                  sayfaSayisi={sonuc.sayfaSayisi}
                  temelYol="/panel/arama"
                  parametreler={sp}
                />
              </>
            )}
          </Kart>
        )}
      </div>
    </>
  );
}
