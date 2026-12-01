"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Landmark,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { EMLAK_TURU, ISLEM_TURU } from "@/lib/etiketler";
import { para, tarih } from "@/lib/bicim";
import { eidsYetkiReferansi } from "@/lib/deprem";

export type UyumlulukEmlak = {
  id: string;
  ilan_no: number;
  baslik: string;
  islem_turu: "kiralik" | "satilik";
  emlak_turu: keyof typeof EMLAK_TURU;
  durum: string;
  fiyat: number;
  il: string;
  ilce: string;
  oda_sayisi: string;
  m2_brut: number;
  yayin_tarihi: string;
};

type Sekme = "eids" | "sablonlar" | "guvenli_odeme";

type SablonTuru =
  | "yetkilendirme"
  | "gosterme"
  | "satis_aracilik"
  | "kiralama_aracilik";

const SABLON_META: Record<
  SablonTuru,
  { kod: string; ad: string; surum: string; gecerlilik: string; ozet: string }
> = {
  yetkilendirme: {
    kod: "SY-2026",
    ad: "Taşınmaz Yetkilendirme Sözleşmesi",
    surum: "v1.2",
    gecerlilik: "90 gün (Taşınmaz Ticareti Yön. m.15)",
    ozet: "Mülk sahibinin taşınmazın pazarlama ve ilan yayınlama yetkisini emlak işletmesine devrini düzenler.",
  },
  gosterme: {
    kod: "TGB-2026",
    ad: "Taşınmaz Gösterme Belgesi",
    surum: "v1.1",
    gecerlilik: "Ziyaret anında düzenlenir (Yön. m.18)",
    ozet: "Alıcı veya kiracı adayına taşınmazın gösterildiğini ve hizmet bedeli koşullarını belgelendirir.",
  },
  satis_aracilik: {
    kod: "ASA-2026",
    ad: "Alım Satıma Aracılık Sözleşmesi",
    surum: "v1.2",
    gecerlilik: "İşlem tamamlanana dek (KDV hariç maks. %4)",
    ozet: "Satıcı, alıcı ve emlak işletmesi arasındaki satış aracılık şartlarını ve hizmet bedeli paylaşımını belirler.",
  },
  kiralama_aracilik: {
    kod: "KA-2026",
    ad: "Kiralamaya Aracılık Sözleşmesi",
    surum: "v1.1",
    gecerlilik: "Kira sözleşmesi imzasına dek (maks. 1 aylık kira)",
    ozet: "Kiralama aracılık hizmeti karşılığı alınacak hizmet bedeli tavanını (KDV hariç 1 aylık kira) düzenler.",
  },
};

const ODEME_ASAMALARI = [
  { id: 0, ad: "Alıcı & Satıcı Hazır", detay: "Tarafların kimlik ve taşınmaz bilgileri doğrulandı (demo)." },
  { id: 1, ad: "Ödeme Referansı Üretildi", detay: "Emanet hesap referans numarası oluşturuldu (örnek akış)." },
  { id: 2, ad: "Emanet Hesapta Bekliyor", detay: "Satış bedeli tapu tescili tamamlanana dek blokede tutulur (simülasyon)." },
  { id: 3, ad: "Tapu Tescili Onaylandı", detay: "Tapu devri teyit edildiğinde tutar serbest bırakılır (demo)." },
  { id: 4, ad: "İşlem Tamamlandı", detay: "Satıcı hesabına aktarım simülasyonu tamamlandı." },
];

function gunEkle(isoTarih: string, gun: number): string {
  const d = new Date(isoTarih);
  if (Number.isNaN(d.getTime())) return isoTarih;
  d.setDate(d.getDate() + gun);
  return d.toISOString().slice(0, 10);
}

export function UyumlulukMerkezi({
  emlaklar,
  ofisUnvan,
  ofisYetkili,
}: {
  emlaklar: UyumlulukEmlak[];
  ofisUnvan: string;
  ofisYetkili: string;
}) {
  const [sekme, setSekme] = useState<Sekme>("eids");

  // EİDS demo yerel durum anahtarları
  const [eidsDurumlar, setEidsDurumlar] = useState<
    Record<string, "dogrulandi" | "bekliyor" | "suresi_yaklasiyor" | "suresi_doldu">
  >(() => {
    const baslangic: Record<
      string,
      "dogrulandi" | "bekliyor" | "suresi_yaklasiyor" | "suresi_doldu"
    > = {};
    emlaklar.forEach((e, idx) => {
      if (e.durum === "pasif") baslangic[e.id] = "bekliyor";
      else if (idx % 9 === 5) baslangic[e.id] = "suresi_yaklasiyor";
      else if (idx % 11 === 8) baslangic[e.id] = "suresi_doldu";
      else baslangic[e.id] = "dogrulandi";
    });
    return baslangic;
  });

  // Sözleşme şablonu durumu
  const [sablon, setSablon] = useState<SablonTuru>("yetkilendirme");
  const [seciliEmlakId, setSeciliEmlakId] = useState(emlaklar[0]?.id ?? "");
  const [tarafAd, setTarafAd] = useState("Örnek Mülk Sahibi / Müşteri");
  const [sablonAsama, setSablonAsama] = useState<
    "taslak" | "inceleme" | "imza_bekliyor" | "aktif"
  >("imza_bekliyor");

  // Güvenli Ödeme Demo durumu
  const satiliklar = emlaklar.filter((e) => e.islem_turu === "satilik");
  const [odemeEmlakId, setOdemeEmlakId] = useState(
    satiliklar[0]?.id ?? emlaklar[0]?.id ?? "",
  );
  const [odemeAsama, setOdemeAsama] = useState(1);
  const [odemeIptal, setOdemeIptal] = useState(false);

  const seciliEmlak =
    emlaklar.find((e) => e.id === seciliEmlakId) ?? emlaklar[0];
  const odemeEmlak =
    emlaklar.find((e) => e.id === odemeEmlakId) ?? satiliklar[0] ?? emlaklar[0];

  const eidsOzet = {
    dogrulandi: Object.values(eidsDurumlar).filter((d) => d === "dogrulandi").length,
    bekliyor: Object.values(eidsDurumlar).filter((d) => d === "bekliyor").length,
    yaklasan: Object.values(eidsDurumlar).filter((d) => d === "suresi_yaklasiyor").length,
    dolmus: Object.values(eidsDurumlar).filter((d) => d === "suresi_doldu").length,
  };

  const seciliMeta = SABLON_META[sablon];

  return (
    <div className="space-y-6">
      {/* Sekmeler */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-cizgi-koyu bg-white p-2 yazdirma-gizle">
        {[
          { id: "eids" as const, ad: "EİDS & Yetkilendirme Takibi (Demo)", ikon: ShieldCheck },
          { id: "sablonlar" as const, ad: "Sektörel Sözleşme Şablonları", ikon: FileCheck2 },
          { id: "guvenli_odeme" as const, ad: "Güvenli Ödeme Sistemi (Demo)", ikon: Landmark },
        ].map(({ id, ad, ikon: Ikon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSekme(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-all cursor-pointer ${
              sekme === id
                ? "bg-marka-600 text-white shadow-xs"
                : "text-metin-ikincil hover:bg-yuzey-alt hover:text-metin"
            }`}
          >
            <Ikon className="size-4" />
            <span>{ad}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: EİDS & YETKİLENDİRME TAKİBİ */}
      {sekme === "eids" && (
        <div className="space-y-5">
          <div className="grid gap-3.5 sm:grid-cols-4">
            {[
              { etiket: "Doğrulandı (Demo)", sayi: eidsOzet.dogrulandi, renk: "text-basari-600" },
              { etiket: "Doğrulama Bekleyen", sayi: eidsOzet.bekliyor, renk: "text-marka-600" },
              { etiket: "Yetki Süresi Yaklaşan", sayi: eidsOzet.yaklasan, renk: "text-uyari-600" },
              { etiket: "Süresi Dolan Yetki", sayi: eidsOzet.dolmus, renk: "text-vurgu-600" },
            ].map((k) => (
              <div key={k.etiket} className="rounded-2xl border border-cizgi-koyu bg-white p-4">
                <p className="text-[12px] text-metin-silik">{k.etiket}</p>
                <p className={`rakam mt-1 font-display text-[26px] font-extrabold ${k.renk}`}>
                  {k.sayi}
                </p>
              </div>
            ))}
          </div>

          <section className="overflow-hidden rounded-2xl border border-cizgi-koyu bg-white">
            <div className="border-b border-cizgi px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-[15.5px] font-bold text-metin">
                  Portföy İlan Yetkilendirme &amp; EİDS Demo Kayıtları (İlk 15 İlan)
                </h2>
                <p className="text-[12px] text-metin-silik">
                  Taşınmaz Ticareti Yönetmeliği 90 günlük yetkilendirme penceresi takibi (gerçek bakanlık API&apos;si bağlı değildir).
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px] border-collapse">
                <thead>
                  <tr className="bg-yuzey-alt text-left text-[11.5px] uppercase tracking-[0.04em] text-metin-silik border-b border-cizgi">
                    <th className="px-5 py-3 font-semibold">İlan &amp; Konum</th>
                    <th className="px-4 py-3 font-semibold">Demo Referans</th>
                    <th className="px-4 py-3 font-semibold">Yetki Bitiş (90g)</th>
                    <th className="px-4 py-3 font-semibold">EİDS Durumu (Demo)</th>
                    <th className="px-5 py-3 font-semibold text-right">Demo İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cizgi">
                  {emlaklar.slice(0, 15).map((e) => {
                    const durum = eidsDurumlar[e.id] ?? "bekliyor";
                    const ref = eidsYetkiReferansi(e.ilan_no, e.il);
                    const bitis = gunEkle(e.yayin_tarihi, 90);
                    return (
                      <tr key={e.id} className="hover:bg-yuzey-alt/50">
                        <td className="px-5 py-3">
                          <p className="font-semibold text-metin line-clamp-1">{e.baslik}</p>
                          <p className="rakam text-[11.5px] text-metin-silik">
                            #{e.ilan_no} · {e.ilce} / {e.il} · {ISLEM_TURU[e.islem_turu]}
                          </p>
                        </td>
                        <td className="px-4 py-3 rakam text-[12px] text-metin-ikincil whitespace-nowrap">
                          {ref.yetkiKodu}
                          <span className="block text-[11px] text-metin-silik">
                            Ada {ref.ada} / Parsel {ref.parsel}
                          </span>
                        </td>
                        <td className="px-4 py-3 rakam text-metin-ikincil whitespace-nowrap">
                          {tarih(bitis)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                              durum === "dogrulandi"
                                ? "bg-basari-100 text-basari-600"
                                : durum === "bekliyor"
                                  ? "bg-marka-50 text-marka-600"
                                  : durum === "suresi_yaklasiyor"
                                    ? "bg-uyari-100 text-uyari-600"
                                    : "bg-vurgu-100 text-vurgu-600"
                            }`}
                          >
                            {durum === "dogrulandi"
                              ? "Doğrulandı (Demo)"
                              : durum === "bekliyor"
                                ? "Bekliyor"
                                : durum === "suresi_yaklasiyor"
                                  ? "Yenileme Yaklaşıyor"
                                  : "Süresi Doldu"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              setEidsDurumlar((prev) => ({
                                ...prev,
                                [e.id]:
                                  prev[e.id] === "dogrulandi" ? "bekliyor" : "dogrulandi",
                              }))
                            }
                            className="inline-flex h-8 items-center rounded-lg border border-cizgi-koyu bg-white px-3 text-[12px] font-semibold text-metin hover:border-metin cursor-pointer"
                          >
                            {durum === "dogrulandi" ? "Beklemeye Al" : "Demo Doğrula"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: SEKTÖREL SÖZLEŞME ŞABLON MERKEZİ */}
      {sekme === "sablonlar" && seciliEmlak && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="space-y-4 rounded-2xl border border-cizgi-koyu bg-white p-5 lg:col-span-5 yazdirma-gizle">
            <h2 className="font-display text-[16px] font-bold text-metin">
              Belge Şablonu &amp; Yaşam Döngüsü
            </h2>

            <div className="space-y-2">
              {(Object.entries(SABLON_META) as [SablonTuru, (typeof SABLON_META)[SablonTuru]][]).map(
                ([key, m]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSablon(key)}
                    className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      sablon === key
                        ? "border-marka-600 bg-marka-50/70"
                        : "border-cizgi bg-white hover:border-metin/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-metin">{m.ad}</span>
                      <span className="rakam rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-marka-600 border border-marka-100">
                        {m.surum}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-metin-silik">{m.ozet}</p>
                  </button>
                ),
              )}
            </div>

            <div>
              <label htmlFor="s-emlak" className="block text-[12px] font-semibold text-metin-silik mb-1">
                İlgili Taşınmaz
              </label>
              <select
                id="s-emlak"
                value={seciliEmlak.id}
                onChange={(e) => setSeciliEmlakId(e.target.value)}
                className="min-h-10 w-full rounded-xl border border-cizgi-koyu bg-white px-3 py-2 text-[13px] font-medium text-metin cursor-pointer"
              >
                {emlaklar.slice(0, 25).map((e) => (
                  <option key={e.id} value={e.id}>
                    #{e.ilan_no} · {e.ilce} / {e.il} · {e.oda_sayisi} ({para(e.fiyat)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="s-taraf" className="block text-[12px] font-semibold text-metin-silik mb-1">
                Karşı Taraf Ad Soyad
              </label>
              <input
                id="s-taraf"
                type="text"
                value={tarafAd}
                onChange={(e) => setTarafAd(e.target.value)}
                className="min-h-10 w-full rounded-xl border border-cizgi-koyu bg-white px-3 py-2 text-[13px] text-metin"
              />
            </div>

            <div>
              <p className="text-[12px] font-semibold text-metin-silik mb-1.5">
                Süreç Aşaması (Demo Geçiş)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["taslak", "Taslak"],
                    ["inceleme", "İnceleme"],
                    ["imza_bekliyor", "İmza Bekliyor"],
                    ["aktif", "Aktif"],
                  ] as const
                ).map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSablonAsama(k)}
                    className={`rounded-full px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                      sablonAsama === k
                        ? "bg-metin text-white"
                        : "bg-yuzey-alt text-metin-ikincil hover:text-metin"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sağ: Yazdırılabilir Sözleşme Önizleme */}
          <div className="rounded-2xl border border-cizgi-koyu bg-white p-6 lg:col-span-7 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cizgi pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-uyari-100 px-2.5 py-0.5 text-[11px] font-bold text-uyari-600 uppercase">
                    {sablonAsama.replace("_", " ")}
                  </span>
                  <span className="rakam text-[12px] text-metin-silik">
                    {seciliMeta.kod}-{String(seciliEmlak.ilan_no).padStart(4, "0")} · {seciliMeta.surum}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-[20px] font-extrabold text-metin">
                  {seciliMeta.ad}
                </h3>
                <p className="text-[12.5px] text-metin-silik">{seciliMeta.gecerlilik}</p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-marka-600 px-3.5 text-[12.5px] font-semibold text-white hover:bg-marka-700 cursor-pointer yazdirma-gizle"
              >
                <Printer className="size-3.5" />
                <span>Önizlemeyi Yazdır / PDF</span>
              </button>
            </div>

            <dl className="mt-4 grid gap-x-6 sm:grid-cols-2 text-[13px]">
              {[
                ["Emlak İşletmesi", ofisUnvan],
                ["Sorumlu Emlak Danışmanı", ofisYetkili],
                ["Karşı Taraf", tarafAd || "—"],
                ["Taşınmaz", `${seciliEmlak.ilce} / ${seciliEmlak.il} · ${seciliEmlak.oda_sayisi} · ${seciliEmlak.m2_brut} m²`],
                ["İlan No & Tür", `#${seciliEmlak.ilan_no} · ${ISLEM_TURU[seciliEmlak.islem_turu]} ${EMLAK_TURU[seciliEmlak.emlak_turu]}`],
                ["Bedel", para(seciliEmlak.fiyat)],
                [
                  "Hizmet Bedeli Tavanı",
                  seciliEmlak.islem_turu === "satilik"
                    ? "KDV hariç en fazla %4 (Yön. m.20)"
                    : "KDV hariç en fazla 1 aylık kira bedeli (Yön. m.20)",
                ],
                ["Belge Sürümü", `${seciliMeta.surum} (Değişmez kayıt taslağı)`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 border-b border-cizgi py-2">
                  <dt className="text-metin-silik">{k}</dt>
                  <dd className="rakam text-right font-semibold text-metin">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 rounded-xl bg-yuzey-alt p-4 text-[12.5px] leading-relaxed text-metin-ikincil space-y-2">
              <p>
                <strong>1. Konu ve Kapsam:</strong> İşbu belge, Taşınmaz Ticareti Hakkında Yönetmelik hükümleri çerçevesinde tarafların hak ve yükümlülüklerini düzenlemek üzere hazırlanmıştır.
              </p>
              <p>
                <strong>2. Hukuki Geçerlilik ve İmza Notu:</strong> Bu dijital önizleme veya onay kutusu, 5070 sayılı Elektronik İmza Kanunu kapsamında <strong>nitelikli elektronik imza (e-İmza)</strong> yerine geçmez ve taşınmaz mülkiyet devri (tapu tescili) sağlamaz. Islak imzalı nüsha veya yetkili e-İmza ile tamamlanmalıdır.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: GÜVENLİ ÖDEME SİSTEMİ DEMO AKIŞI */}
      {sekme === "guvenli_odeme" && odemeEmlak && (
        <div className="rounded-2xl border border-[#d6e4ff] bg-gradient-to-b from-[#f4f8ff] to-white p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-marka-100 px-3 py-0.5 text-[11.5px] font-bold text-marka-600">
                <Clock className="size-3.5" />
                Ticaret Bakanlığı 1 Aralık 2026 Mevzuatı · Kontrollü Demo Akışı
              </span>
              <h2 className="mt-2 font-display text-[20px] font-extrabold text-metin">
                Taşınmaz Satışlarında Güvenli Ödeme Sistemi Simülatörü
              </h2>
              <p className="mt-0.5 text-[13px] text-metin-ikincil">
                Tapu devri ile satış bedelinin eş zamanlı el değiştirmesini modelleyen demo süreç ekranı. Gerçek para transferi ve banka bilgisi toplanmaz.
              </p>
            </div>
            <div className="w-full sm:w-72">
              <label htmlFor="go-emlak" className="block text-[11.5px] font-semibold text-metin-silik mb-1">
                Satış İşlemi Seçin
              </label>
              <select
                id="go-emlak"
                value={odemeEmlak.id}
                onChange={(e) => {
                  setOdemeEmlakId(e.target.value);
                  setOdemeAsama(0);
                  setOdemeIptal(false);
                }}
                className="min-h-10 w-full rounded-xl border border-cizgi-koyu bg-white px-3 py-2 text-[12.5px] font-semibold text-metin cursor-pointer"
              >
                {(satiliklar.length ? satiliklar : emlaklar).slice(0, 12).map((e) => (
                  <option key={e.id} value={e.id}>
                    #{e.ilan_no} · {e.ilce}/{e.il} ({para(e.fiyat)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-cizgi bg-white p-4 text-[13px]">
            <div>
              <p className="text-[11.5px] text-metin-silik">Demo Referans Kodu</p>
              <p className="rakam font-bold text-marka-600">
                DEMO-GOS-2026-{String(odemeEmlak.ilan_no).padStart(4, "0")}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] text-metin-silik">Simüle Edilen Satış Bedeli</p>
              <p className="rakam font-display text-[17px] font-extrabold text-metin">
                {para(odemeEmlak.fiyat)}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] text-metin-silik">İşlem Durumu</p>
              <p className="font-bold text-metin">
                {odemeIptal ? "İptal Edildi (Demo)" : ODEME_ASAMALARI[odemeAsama].ad}
              </p>
            </div>
          </div>

          {/* 5 Adımlı Süreç Çizelgesi */}
          <ol className="grid gap-3 md:grid-cols-5">
            {ODEME_ASAMALARI.map((a) => {
              const tamam = !odemeIptal && odemeAsama > a.id;
              const aktif = !odemeIptal && odemeAsama === a.id;
              return (
                <li
                  key={a.id}
                  className={`rounded-xl border p-3.5 transition-all ${
                    aktif
                      ? "border-marka-600 bg-white shadow-sm ring-2 ring-marka-100"
                      : tamam
                        ? "border-[#bbf7d0] bg-[#f0fdf4]"
                        : "border-cizgi bg-white/70 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="rakam text-[11px] font-bold text-metin-silik">
                      Adım {a.id + 1}
                    </span>
                    {tamam && <CheckCircle2 className="size-4 text-basari-600" />}
                  </div>
                  <p className="text-[13px] font-bold text-metin">{a.ad}</p>
                  <p className="mt-1 text-[11.5px] text-metin-silik leading-snug">
                    {a.detay}
                  </p>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={odemeIptal || odemeAsama >= ODEME_ASAMALARI.length - 1}
                onClick={() => setOdemeAsama((s) => Math.min(ODEME_ASAMALARI.length - 1, s + 1))}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-marka-600 px-4 text-[13px] font-semibold text-white hover:bg-marka-700 disabled:opacity-45 cursor-pointer"
              >
                <span>Sonraki Aşamaya Geç (Demo)</span>
                <ArrowRight className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setOdemeIptal(true)}
                className="inline-flex h-10 items-center rounded-xl border border-cizgi-koyu bg-white px-4 text-[13px] font-semibold text-vurgu-600 hover:border-vurgu-500 cursor-pointer"
              >
                İşlemi İptal Et
              </button>
              <button
                type="button"
                onClick={() => {
                  setOdemeAsama(0);
                  setOdemeIptal(false);
                }}
                className="inline-flex h-10 items-center rounded-xl border border-cizgi-koyu bg-white px-4 text-[13px] font-semibold text-metin hover:border-metin cursor-pointer"
              >
                Sıfırla
              </button>
            </div>
            <p className="text-[11.5px] text-metin-silik">
              Bu akış resmi banka/emanet onayı değildir; yalnızca işlem durum makinesi gösterimidir.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
