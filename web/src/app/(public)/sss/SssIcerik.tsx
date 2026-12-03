"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, HelpCircle, Mail, Search, Sparkles, X } from "lucide-react";
import { IletisimFormu, type IletisimIlanSecenegi } from "@/components/IletisimFormu";

type SssOgesi = {
  id: string;
  soru: string;
  cevap: string;
};

type SssKategori = {
  id: string;
  baslik: string;
  sorular: SssOgesi[];
};

const KATEGORILER: SssKategori[] = [
  {
    id: "genel",
    baslik: "Genel & Üyelik",
    sorular: [
      {
        id: "uye-olma",
        soru: "Platforma nasıl üye olabilirim, üyelik ücretli mi?",
        cevap:
          "Sağ üst menüden 'Hesap oluştur' seçeneğine tıklayarak ad, soyad, e-posta ve cep telefonu bilgilerinizle ücretsiz üye olabilirsiniz. Üyelik oluşturduğunuzda ilan kaydetme, randevu alma ve emlakçı ile mesajlaşma özelliklerinin tümünü kullanabilirsiniz.",
      },
      {
        id: "eski-kayit-baglama",
        soru: "Emlakçı beni daha önce sisteme kaydettiyse ilanlarım hesabıma bağlanır mı?",
        cevap:
          "Evet. Kayıt olurken emlakçınızın sizin için kullandığı aynı e-posta adresini girerseniz, daha önce adınıza açılan ilanlar ve kayıtlar otomatik olarak hesabınızla eşleştirilir.",
      },
      {
        id: "guvenlik-2fa",
        soru: "Hesabımın güvenliğini nasıl artırabilirim?",
        cevap:
          "Profil menüsündeki 'Hesap Güvenliği & 2FA' sayfasından parolanızı güncelleyebilir, iki adımlı doğrulama (2FA) ayarlarınızı yönetebilir ve aktif oturumlarınızı kontrol edebilirsiniz.",
      },
      {
        id: "kvkk-gizlilik",
        soru: "Kişisel verilerim ve KVKK haklarım nasıl korunuyor?",
        cevap:
          "Tüm verileriniz KVKK Aydınlatma Metni ve Gizlilik Politikası çerçevesinde saklanır. Profil menüsündeki 'Gizlilik & KVKK Merkezi' üzerinden izin tercihlerinizi dilediğiniz zaman güncelleyebilirsiniz.",
      },
    ],
  },
  {
    id: "alim-satim",
    baslik: "Alım, Satım & Kiralama",
    sorular: [
      {
        id: "ilan-karsilastirma",
        soru: "İlanları yan yana nasıl karşılaştırabilirim?",
        cevap:
          "İlan kartları üzerindeki karşılaştırma (terazi) ikonuna tıklayarak en fazla 3 ilanı seçebilirsiniz. Ekranın altında açılan çubuktan 'Yan Yana Karşılaştır' butonuna bastığınızda fiyat, m² birim fiyatı, deprem yönetmeliği ve olanaklar yan yana gösterilir.",
      },
      {
        id: "favori-kaydetme",
        soru: "Beğendiğim ilanları nasıl kaydedebilirim?",
        cevap:
          "İlan kartlarının sağ üst köşesindeki, ilan detay sayfasındaki veya karşılaştırma penceresindeki kalp simgesine tıklayarak ilanı 'Kaydettiğim İlanlar' listenize ekleyebilirsiniz.",
      },
      {
        id: "ozel-talep",
        soru: "Aradığım kriterlere uygun ilan yoksa ne yapabilirim?",
        cevap:
          "Profil menüsünden 'Talep Oluştur' sayfasına giderek bütçe, ilçe, oda sayısı ve tercih ettiğiniz özellikleri belirtebilirsiniz. Kriterlerinize uygun yeni portföy eklendiğinde danışmanlarımız sizinle iletişime geçer.",
      },
    ],
  },
  {
    id: "randevu-ilan",
    baslik: "Randevu & İlan Verme",
    sorular: [
      {
        id: "randevu-alma",
        soru: "Bir mülkü yerinde görmek için nasıl randevu alabilirim?",
        cevap:
          "İlgilendiğiniz ilanın detay sayfasındaki randevu formundan uygun tarih ve saati seçerek talep oluşturabilirsiniz. Randevularınızın güncel durumunu 'Randevularım' ekranından takip edebilirsiniz.",
      },
      {
        id: "ilan-verme",
        soru: "Kendi mülkümü satmak veya kiralamak için nasıl ilan verebilirim?",
        cevap:
          "Giriş yaptıktan sonra profil menüsündeki 'Yeni İlan Ver' seçeneğini kullanarak mülk bilgilerinizi ve talebinizi iletebilirsiniz. İlanınız emlak danışmanı onayının ardından yayına alınır.",
      },
      {
        id: "mesajlasma",
        soru: "İlan sahibi veya emlak danışmanıyla nasıl iletişime geçerim?",
        cevap:
          "İlan detay sayfasından mesaj gönderebilir, tüm geçmiş yazışmalarınıza profil menüsündeki 'Mesajlarım' bölümünden ulaşabilirsiniz.",
      },
    ],
  },
  {
    id: "ai-araclar",
    baslik: "AI Danışman & Araçlar",
    sorular: [
      {
        id: "ai-danisman-nedir",
        soru: "AI Emlak Danışmanı ne işe yarar?",
        cevap:
          "AI Emlak Danışmanı, doğal dilde yazdığınız istekleri (ör. 'Çankaya'da 3+1 metroya yakın kiralık daire') anlayarak mevcut portföyümüzdeki en uygun ilanları bulur ve sorularınızı anında yanıtlar.",
      },
      {
        id: "finansal-araclar",
        soru: "Vergi & Finansal Araçlar bölümünde neler hesaplanabiliyor?",
        cevap:
          "'Vergi & Finansal Araçlar' sayfasında tapu harcı, değer artış kazancı vergisi, kredi taksit simülasyonu ve alım-satım işlem maliyetlerini ilan fiyatına göre otomatik hesaplayabilirsiniz.",
      },
      {
        id: "deprem-bilgisi",
        soru: "İlanlardaki deprem yönetmeliği bilgisi nasıl belirleniyor?",
        cevap:
          "Bina yaşı bilgisine göre Türkiye Bina Deprem Yönetmeliği dönemleri (2018 TBDY, 2007 DBYBHY ve öncesi) otomatik sınıflandırılarak ilan detayında ve karşılaştırma ekranında gösterilir.",
      },
    ],
  },
];

export function SssIcerik({
  oturumAdSoyad = "",
  oturumEposta = "",
  ilanlar = [],
}: {
  oturumAdSoyad?: string;
  oturumEposta?: string;
  ilanlar?: IletisimIlanSecenegi[];
}) {
  const [arama, setArama] = useState("");
  const [seciliKategori, setSeciliKategori] = useState<string>("tumu");
  const [acikIdler, setAcikIdler] = useState<Record<string, boolean>>({
    "uye-olma": true,
  });
  const [iletisimAcik, setIletisimAcik] = useState(false);

  const filtrelenmis = useMemo(() => {
    const q = arama.trim().toLocaleLowerCase("tr-TR");
    return KATEGORILER.filter((k) => seciliKategori === "tumu" || k.id === seciliKategori)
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
    <div className="space-y-8">
      {/* Arama ve Kategori Filtreleri */}
      <div className="space-y-4 rounded-2xl border border-cizgi bg-white p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-metin-silik" />
          <input
            type="search"
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            placeholder="Sorularda ara (ör. randevu, tapu, 2FA, AI danışman)..."
            aria-label="Sıkça sorulan sorularda ara"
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
          {KATEGORILER.map((kat) => (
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

      {/* Akordeon Kategorileri */}
      {filtrelenmis.length === 0 ? (
        <div className="rounded-2xl border border-cizgi bg-white px-6 py-12 text-center">
          <HelpCircle className="mx-auto size-8 text-metin-silik" />
          <p className="mt-3 text-[15px] font-semibold text-metin">
            Aramanızla eşleşen bir soru bulunamadı.
          </p>
          <p className="mt-1 text-[13.5px] text-metin-silik">
            Farklı bir anahtar kelime deneyebilir veya AI Emlak Danışmanımıza sorabilirsiniz.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filtrelenmis.map((kat) => (
            <section key={kat.id} className="space-y-3">
              <h2 className="font-display text-[17px] font-bold text-metin">
                {kat.baslik}
              </h2>
              <div className="divide-y divide-cizgi overflow-hidden rounded-2xl border border-cizgi bg-white">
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
                          {item.cevap}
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

      {/* Alt Yönlendirme Kartı */}
      <div className="rounded-2xl border border-cizgi bg-yuzey-alt/60 p-6 space-y-5">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-[16px] font-bold text-metin">
              Aradığınız yanıtı bulamadınız mı?
            </h3>
            <p className="mt-1 text-[13.5px] text-metin-ikincil">
              AI Emlak Danışmanımıza anlık soru sorabilir veya ekibimizle iletişime geçebilirsiniz.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/ai-danisman"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-marka-600 px-4 text-[13.5px] font-semibold text-white hover:bg-marka-700 transition-colors"
            >
              <Sparkles className="size-4" />
              AI Danışmana Sor
            </Link>
            <button
              type="button"
              onClick={() => setIletisimAcik((v) => !v)}
              aria-expanded={iletisimAcik}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-cizgi bg-white px-4 text-[13.5px] font-semibold text-metin hover:bg-yuzey-alt transition-colors cursor-pointer"
            >
              <Mail className="size-4 text-metin-silik" />
              Bizimle İletişime Geç
              <ChevronDown
                className={`size-4 text-metin-silik transition-transform duration-200 ${
                  iletisimAcik ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {iletisimAcik && (
          <div className="border-t border-cizgi pt-5 rounded-xl bg-white p-5">
            <IletisimFormu
              baslangicAdSoyad={oturumAdSoyad}
              baslangicEposta={oturumEposta}
              ilanlar={ilanlar}
            />
          </div>
        )}
      </div>
    </div>
  );
}
