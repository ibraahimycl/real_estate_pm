"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { Uyari } from "@/components/ui/Uyari";

type Mesaj = { rol: "user" | "assistant"; icerik: string };

const ILAN_YOLU_BOL = /(\/ilan\/[0-9a-fA-F-]{36})/g;
const ILAN_YOLU_SINA = /^\/ilan\/[0-9a-fA-F-]{36}$/;

function MetinParcalari({ metin }: { metin: string }) {
  return (
    <>
      {metin.split(ILAN_YOLU_BOL).map((parca, i) =>
        ILAN_YOLU_SINA.test(parca) ? (
          <a
            key={i}
            href={parca}
            className="font-semibold text-marka-600 underline underline-offset-2"
          >
            İlanı incele →
          </a>
        ) : (
          <span key={i}>{parca}</span>
        ),
      )}
    </>
  );
}

function acilisMesaji(unvan: string): Mesaj {
  return {
    rol: "assistant",
    icerik:
      `Merhaba, ${unvan}'a hoş geldiniz. Ben ofisin yapay zekâ danışmanıyım. ` +
      "Aradığınız evi veya iş yerini anlatın; portföyümüzde uygun kayıt varsa hemen söyleyeyim. " +
      "Bulamazsak, isterseniz kriterlerinizi kaydedip uygun ilan düştüğünde size haber verelim.",
  };
}

const ORNEK_SORULAR = [
  "Gölbaşı'nda 2+1 kiralık ev arıyorum, bütçem 25 bin TL.",
  "Çankaya'da eşyalı 1+1 kiralık var mı?",
  "3 numaralı ilanın fiyatı ne kadar?",
];

export function SohbetPaneli({
  aiAktif,
  unvan,
}: {
  aiAktif: boolean;
  unvan: string;
}) {
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([acilisMesaji(unvan)]);
  const [girdi, setGirdi] = useState("");
  const [bekliyor, setBekliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [gorusmeId, setGorusmeId] = useState<string | null>(null);
  const [talepKaydedildi, setTalepKaydedildi] = useState(false);
  const listeRef = useRef<HTMLDivElement>(null);

  // Yalnızca mesaj kutusunu kaydır. scrollIntoView en yakın kaydırılabilir
  // atayı arayıp sayfanın kendisini de kaydırdığı için, mesaj gönderince
  // ekran yukarı zıplıyordu.
  useEffect(() => {
    const liste = listeRef.current;
    if (!liste) return;
    liste.scrollTo({ top: liste.scrollHeight, behavior: "smooth" });
  }, [mesajlar, bekliyor]);

  async function gonder(metin: string) {
    const temiz = metin.trim();
    if (!temiz || bekliyor) return;

    setHata(null);
    setGirdi("");
    setMesajlar((o) => [...o, { rol: "user", icerik: temiz }]);
    setBekliyor(true);

    try {
      const yanit = await fetch("/api/ai/gorusme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gorusme_id: gorusmeId, mesaj: temiz }),
      });

      // Doğrulama hataları ve mesaj sınırı düz JSON döner.
      const tur = yanit.headers.get("Content-Type") ?? "";
      if (!tur.includes("ndjson")) {
        const veri = await yanit.json();
        if (!yanit.ok) {
          setHata(veri.hata ?? "Yanıt alınamadı.");
          return;
        }
        if (veri.gorusme_id) setGorusmeId(veri.gorusme_id);
        setMesajlar((o) => [...o, { rol: "assistant", icerik: veri.yanit }]);
        return;
      }

      const okuyucu = yanit.body?.getReader();
      if (!okuyucu) {
        setHata("Yanıt akışı başlatılamadı.");
        return;
      }

      const cozucu = new TextDecoder();
      let tampon = "";
      let balonAcildi = false;

      /** Gelen parçayı son baloncuğa ekler; ilk parçada baloncuğu açar. */
      const parcaEkle = (parca: string) => {
        // Kararı çağrı anında sabitle: setMesajlar'a verilen fonksiyon
        // DAHA SONRA çalışır, o yüzden içeride balonAcildi okunursa
        // güncellenmiş değeri görür ve ilk parça kullanıcının
        // baloncuğuna eklenir.
        const ilkParca = !balonAcildi;
        if (ilkParca) {
          balonAcildi = true;
          // İlk harf göründüğü anda "yazıyor" göstergesi kalkar.
          setBekliyor(false);
        }

        setMesajlar((o) => {
          const son = o[o.length - 1];
          // Ek güvenlik: hiçbir koşulda kullanıcı baloncuğuna yazılmaz.
          if (ilkParca || !son || son.rol !== "assistant") {
            return [...o, { rol: "assistant", icerik: parca }];
          }
          const kopya = [...o];
          kopya[kopya.length - 1] = { ...son, icerik: son.icerik + parca };
          return kopya;
        });
      };

      // Satır satır NDJSON çözümlemesi; son satır yarım kalabilir.
      for (;;) {
        const { done, value } = await okuyucu.read();
        if (done) break;

        tampon += cozucu.decode(value, { stream: true });
        const satirlar = tampon.split("\n");
        tampon = satirlar.pop() ?? "";

        for (const satir of satirlar) {
          if (!satir.trim()) continue;
          let olay: {
            tip: string;
            metin?: string;
            gorusme_id?: string;
            talep_kaydedildi?: boolean;
            hata?: string;
          };
          try {
            olay = JSON.parse(satir);
          } catch {
            continue;
          }

          if (olay.tip === "basla" && olay.gorusme_id) {
            setGorusmeId(olay.gorusme_id);
          } else if (olay.tip === "parca" && olay.metin) {
            parcaEkle(olay.metin);
          } else if (olay.tip === "son") {
            if (olay.talep_kaydedildi) setTalepKaydedildi(true);
          } else if (olay.tip === "hata") {
            setHata(olay.hata ?? "Yanıt üretilemedi.");
          }
        }
      }
    } catch {
      setHata("Bağlantı kurulamadı. Lütfen tekrar deneyin.");
    } finally {
      setBekliyor(false);
    }
  }

  return (
    <div className="flex h-[min(42rem,72dvh)] flex-col overflow-hidden rounded-2xl border border-cizgi-koyu bg-white shadow-[0_2px_19px_-4px_rgba(1,1,63,0.08)]">
      {/* Üst Başlık */}
      <div className="flex items-center gap-3 border-b border-cizgi px-5 py-4">
        <span className="grid size-10 place-items-center rounded-full bg-marka-600 text-white">
          <Sparkles className="size-4.5" />
        </span>
        <div className="min-w-0">
          <p className="font-display text-[15px] font-bold text-metin">
            AI Emlak Danışmanı
          </p>
          <p className="flex items-center gap-1.5 text-[12px] text-metin-silik">
            <span className="size-2 rounded-full bg-basari-600" />
            {aiAktif ? "Çevrim içi · Canlı portföye bağlı" : "Kural tabanlı portföy modu"}
          </p>
        </div>
        {talepKaydedildi && (
          <span className="ml-auto rounded-full bg-basari-100 px-3 py-1 text-[12px] font-semibold text-basari-600">
            Talebiniz kaydedildi
          </span>
        )}
      </div>

      {/* Mesaj Alanı */}
      <div
        ref={listeRef}
        className="flex-1 space-y-3.5 overflow-y-auto px-5 py-5"
      >
        {mesajlar.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.rol === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[82%] whitespace-pre-line rounded-2xl px-4 py-3 text-[14px] leading-relaxed ${
                m.rol === "user"
                  ? "rounded-br-sm bg-marka-600 text-white"
                  : "rounded-bl-sm bg-yuzey-alt text-metin border border-cizgi"
              }`}
            >
              {m.rol === "assistant" ? (
                <MetinParcalari metin={m.icerik} />
              ) : (
                m.icerik
              )}
            </div>
          </div>
        ))}

        {bekliyor && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-yuzey-alt border border-cizgi px-4 py-3">
              <span className="flex gap-1.5" aria-label="Danışman yazıyor">
                {[0, 150, 300].map((g) => (
                  <span
                    key={g}
                    className="size-1.5 animate-bounce rounded-full bg-metin-silik"
                    style={{ animationDelay: `${g}ms` }}
                  />
                ))}
              </span>
            </div>
          </div>
        )}

        {hata && <Uyari tur="hata">{hata}</Uyari>}

        {mesajlar.length === 1 && (
          <div className="pt-2">
            <p className="mb-2.5 text-[12px] font-semibold text-metin-silik">
              Hızlı başlangıç soruları
            </p>
            <div className="flex flex-wrap gap-2">
              {ORNEK_SORULAR.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => gonder(s)}
                  className="rounded-full border border-cizgi-koyu bg-white px-3.5 py-2 text-[13px] font-medium text-metin hover:border-metin hover:bg-yuzey-alt transition-colors cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Mesaj Giriş Çubuğu */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          gonder(girdi);
        }}
        className="flex items-center gap-2 border-t border-cizgi bg-white p-3.5"
      >
        <input
          value={girdi}
          onChange={(e) => setGirdi(e.target.value)}
          placeholder="Örn: Çankaya'da 3+1 kiralık, asansörlü daire arıyorum…"
          maxLength={1000}
          disabled={bekliyor}
          aria-label="Mesajınız"
          className="h-11 flex-1 rounded-full border border-[#b0b0b0] bg-white px-4 text-[14px] text-metin placeholder:text-metin-silik focus:border-metin focus:outline-none disabled:bg-yuzey-alt"
        />
        <button
          type="submit"
          disabled={bekliyor || girdi.trim() === ""}
          aria-label="Gönder"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-marka-600 px-5 text-[14px] font-semibold text-white hover:bg-marka-700 disabled:bg-pasif-zemin disabled:text-pasif-metin transition-colors cursor-pointer"
        >
          <Send className="size-4" />
          <span className="hidden sm:inline">Gönder</span>
        </button>
      </form>
    </div>
  );
}
