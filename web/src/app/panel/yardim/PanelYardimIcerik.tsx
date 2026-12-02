"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ChevronDown, HelpCircle, Search, X } from "lucide-react";

type RehberOgesi = {
  id: string;
  soru: string;
  cevap: string;
  baglanti?: { etiket: string; href: string };
};

type RehberKategorisi = {
  id: string;
  baslik: string;
  sorular: RehberOgesi[];
};

const REHBER_KATEGORILERI: RehberKategorisi[] = [
  {
    id: "portfoy",
    baslik: "Ofis & Portföy Yönetimi",
    sorular: [
      {
        id: "isyeri-tanimi",
        soru: "İş yeri bilgileri (unvan, adres, telefon, logo) nereden güncellenir?",
        cevap:
          "Yan menüdeki 'Ofis ve Portföy > İş Yeri Tanımı' sayfasından ofis unvanı, iletişim bilgileri, adres ve yetki belgesi bilgilerinizi güncelleyebilirsiniz. Buradaki işletme adı hem vitrin başlığında hem de AI danışman yanıtlarında otomatik kullanılır.",
        baglanti: { etiket: "İş Yeri Tanımına Git", href: "/panel/isyeri" },
      },
      {
        id: "yeni-emlak-kaydi",
        soru: "Yeni bir emlak ilanı nasıl eklenir ve yayınlanır?",
        cevap:
          "'Emlak Kayıtları' sayfasındaki 'Yeni Emlak Ekle' butonunu kullanarak mülkün temel bilgilerini, konumunu, oda/m² detaylarını, fiyatını ve durumunu (Aktif, Pasif, Rezerve, Satıldı/Kiralandı) girebilirsiniz. İlan föyü çıktısını da aynı kayıt üzerinden alabilirsiniz.",
        baglanti: { etiket: "Yeni Emlak Ekle", href: "/panel/emlaklar/yeni" },
      },
      {
        id: "ilan-talepleri-onay",
        soru: "Müşterilerin 'Yeni İlan Ver' üzerinden gönderdiği ilan talepleri nereye düşer?",
        cevap:
          "Müşterilerin oluşturduğu ilan talepleri 'Arama ve Takip > İlan Talepleri' bölümüne pasif olarak düşer. Buradan ilanı inceleyip kendinize danışman olarak atayabilir ve yayına alabilirsiniz.",
        baglanti: { etiket: "İlan Taleplerini Gör", href: "/panel/ilan-talepleri" },
      },
    ],
  },
  {
    id: "musteri-talep",
    baslik: "Müşteriler & Talep Eşleştirme",
    sorular: [
      {
        id: "musteri-ekleme-tckn",
        soru: "Müşteri kaydı açarken TCKN/Vergi No ve e-posta eşleşmesi nasıl çalışır?",
        cevap:
          "'Müşteriler > Yeni Müşteri' formunda TCKN ve Vergi Numarası sağlama algoritmasıyla otomatik doğrulanır. Müşteri daha sonra aynı e-posta ile siteye üye olduğunda, onun adına eklediğiniz mülkler ve kayıtlar hesabına otomatik bağlanır.",
        baglanti: { etiket: "Müşterilere Git", href: "/panel/musteriler" },
      },
      {
        id: "talep-analizi",
        soru: "Talep Analizi ekranı ne işe yarar?",
        cevap:
          "'Talep Analizi' ekranı, müşterilerinizin aktif arama talepleriyle elinizdeki mevcut portföy arasındaki uyumu puanlar ve bölgesel boşlukları/fırsatları gösterir.",
        baglanti: { etiket: "Talep Analizini Aç", href: "/panel/talep-analizi" },
      },
    ],
  },
  {
    id: "randevu-sozlesme",
    baslik: "Randevu, Mesaj & Sözleşmeler",
    sorular: [
      {
        id: "randevu-yonetimi",
        soru: "Gelen randevu taleplerini nasıl onaylarım veya iptal ederim?",
        cevap:
          "'Arama ve Takip > Randevular' sayfasında bekleyen talepleri görebilir, tek tıkla onaylayabilir, tamamlandı olarak işaretleyebilir veya iptal edebilirsiniz.",
        baglanti: { etiket: "Randevuları Yönet", href: "/panel/randevular" },
      },
      {
        id: "sozlesme-olusturma",
        soru: "Satış veya kira sözleşmesi nasıl oluşturulur ve yazdırılır?",
        cevap:
          "'Arama ve Takip > Sözleşmeler' bölümünden ilgili mülk ve müşteriyi seçerek sözleşme oluşturabilirsiniz. Oluşturulan her sözleşmenin yazdırmaya hazır çıktı görünümüne tek tıkla ulaşabilirsiniz.",
        baglanti: { etiket: "Sözleşmelere Git", href: "/panel/sozlesmeler" },
      },
      {
        id: "ai-mesaj-gorusme",
        soru: "AI Mesajları ve AI Görüşmeleri arasındaki fark nedir?",
        cevap:
          "'AI Mesajları' ziyaretçilerin ilanlar üzerinden bıraktığı mesaj ve iletişim kayıtlarını, 'AI Görüşmeleri' ise AI Emlak Danışmanı ile yapılan sohbet dökümlerini ve özetlerini gösterir.",
        baglanti: { etiket: "AI Görüşmelerini İncele", href: "/panel/gorusmeler" },
      },
    ],
  },
  {
    id: "mevzuat-finans",
    baslik: "Mevzuat, EİDS & Finansal Araçlar",
    sorular: [
      {
        id: "eids-uyumluluk",
        soru: "EİDS, Şablon & Ödeme ekranı ne için kullanılır?",
        cevap:
          "'Mevzuat & Finans > EİDS, Şablon & Ödeme' bölümünde Elektronik İlan Doğrulama Sistemi (EİDS) yetki kontrollerini, hazır sözleşme/belge şablonlarını ve kapora/ödeme takip adımlarını yönetebilirsiniz.",
        baglanti: { etiket: "Uyumluluk Merkezine Git", href: "/panel/uyumluluk" },
      },
      {
        id: "vergi-maliyet-analizi",
        soru: "Vergi & Maliyet Analizi ve Komisyon Simülatörü nasıl çalışır?",
        cevap:
          "Portföyünüzdeki bir işlemin tapu harcı, değer artış kazancı vergisi, komisyon oranı ve TÜFE kira artış simülasyonlarını bu ekrandan anında hesaplayıp müşteriye sunabilirsiniz.",
        baglanti: { etiket: "Vergi Analizini Aç", href: "/panel/vergi-analizi" },
      },
    ],
  },
];

export function PanelYardimIcerik() {
  const [arama, setArama] = useState("");
  const [seciliKategori, setSeciliKategori] = useState("tumu");
  const [acikIdler, setAcikIdler] = useState<Record<string, boolean>>({
    "isyeri-tanimi": true,
  });

  const filtrelenmis = useMemo(() => {
    const q = arama.trim().toLocaleLowerCase("tr-TR");
    return REHBER_KATEGORILERI.filter(
      (k) => seciliKategori === "tumu" || k.id === seciliKategori,
    )
      .map((k) => ({
        ...k,
        sorular: q
          ? k.sorular.filter(
              (s) =>
                s.soru.toLocaleLowerCase("tr-TR").includes(q) ||
                s.cevap.toLocaleLowerCase("tr-TR").includes(q),
            )
          : k.sorular,
      }))
      .filter((k) => k.sorular.length > 0);
  }, [arama, seciliKategori]);

  function soruToggle(id: string) {
    setAcikIdler((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="space-y-6">
      {/* Arama ve Kategori Filtreleri */}
      <div className="space-y-4 rounded-2xl border border-cizgi-koyu bg-white p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-metin-silik" />
          <input
            type="search"
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            placeholder="Panel rehberinde ara (ör. EİDS, sözleşme, TCKN, randevu, vergi)..."
            aria-label="Panel yardım rehberinde ara"
            className="h-11 w-full rounded-xl border border-cizgi bg-yuzey-alt/40 pr-10 pl-10 text-[14px] text-metin placeholder:text-metin-silik focus:border-marka-600 focus:bg-white focus:outline-none"
          />
          {arama && (
            <button
              type="button"
              onClick={() => setArama("")}
              aria-label="Aramayı temizle"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-metin-silik hover:bg-yuzey-alt hover:text-metin cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSeciliKategori("tumu")}
            className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
              seciliKategori === "tumu"
                ? "bg-marka-600 text-white"
                : "bg-yuzey-alt text-metin-ikincil hover:text-metin"
            }`}
          >
            Tümü
          </button>
          {REHBER_KATEGORILERI.map((kat) => (
            <button
              key={kat.id}
              type="button"
              onClick={() => setSeciliKategori(kat.id)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                seciliKategori === kat.id
                  ? "bg-marka-600 text-white"
                  : "bg-yuzey-alt text-metin-ikincil hover:text-metin"
              }`}
            >
              {kat.baslik}
            </button>
          ))}
        </div>
      </div>

      {/* Akordeonlar */}
      {filtrelenmis.length === 0 ? (
        <div className="rounded-2xl border border-cizgi-koyu bg-white px-6 py-12 text-center">
          <HelpCircle className="mx-auto size-8 text-metin-silik" />
          <p className="mt-3 text-[15px] font-semibold text-metin">
            Aramanızla eşleşen bir rehber maddesi bulunamadı.
          </p>
          <p className="mt-1 text-[13.5px] text-metin-silik">
            Farklı bir anahtar kelime deneyebilir veya tüm kategorileri görüntüleyebilirsiniz.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filtrelenmis.map((kat) => (
            <section key={kat.id} className="space-y-2.5">
              <h2 className="font-display text-[16px] font-bold text-metin">
                {kat.baslik}
              </h2>
              <div className="divide-y divide-cizgi overflow-hidden rounded-2xl border border-cizgi-koyu bg-white">
                {kat.sorular.map((item) => {
                  const acik = Boolean(acikIdler[item.id]);
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        onClick={() => soruToggle(item.id)}
                        aria-expanded={acik}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-yuzey-alt/40 transition-colors cursor-pointer"
                      >
                        <span className="text-[14.5px] font-semibold text-metin">
                          {item.soru}
                        </span>
                        <ChevronDown
                          className={`size-4.5 shrink-0 text-metin-silik transition-transform duration-200 ${
                            acik ? "rotate-180 text-marka-600" : ""
                          }`}
                        />
                      </button>
                      {acik && (
                        <div className="border-t border-cizgi/60 bg-yuzey-alt/25 px-5 py-4 text-[14px] leading-relaxed text-metin-ikincil">
                          <p>{item.cevap}</p>
                          {item.baglanti && (
                            <Link
                              href={item.baglanti.href}
                              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-marka-600 hover:underline"
                            >
                              {item.baglanti.etiket}
                              <ArrowRight className="size-3.5" />
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
