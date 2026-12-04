import "server-only";

import { para } from "@/lib/bicim";
import { binaYonetmeligi } from "@/lib/deprem";
import { EMLAK_TURU, ISINMA_TURU, ISLEM_TURU } from "@/lib/etiketler";
import type { IlanPublic } from "@/types/database";

export type IlanOzetiSonucu = {
  baslik: "AI Özeti" | "Akıllı Özet";
  kaynak: "gemini" | "kural";
  ozet: string;
};

const ONBELLEK = new Map<string, { zaman: number; sonuc: IlanOzetiSonucu }>();
const TTL_MS = 1000 * 60 * 60 * 12; // 12 saat

function kuralTabanliOzet(ilan: IlanPublic): string {
  const islem = ISLEM_TURU[ilan.islem_turu].toLocaleLowerCase("tr-TR");
  const tur = EMLAK_TURU[ilan.emlak_turu].toLocaleLowerCase("tr-TR");
  const birimM2 = Math.round(ilan.fiyat / Math.max(1, ilan.m2_brut));
  const yonetmelik = binaYonetmeligi(ilan.bina_yasi);

  const konum = ilan.mahalle
    ? `${ilan.ilce} ${ilan.mahalle}`
    : `${ilan.ilce} / ${ilan.il}`;

  const fiyatMetni =
    ilan.islem_turu === "kiralik"
      ? `aylık ${para(ilan.fiyat)}`
      : para(ilan.fiyat);

  const olanaklar = [
    ilan.asansor && "asansör",
    ilan.otopark && "otopark",
    ilan.site_icinde && "site içi yaşam",
    ilan.balkon && "balkon",
    ilan.esyali && "eşyalı teslim",
    ilan.krediye_uygun && "krediye uygunluk",
  ].filter(Boolean) as string[];

  const ilkCumle = `${konum} bölgesinde yer alan bu ${ilan.oda_sayisi} ${islem} ${tur}, ${ilan.m2_net} m² net (${ilan.m2_brut} m² brüt) kullanım alanına ve ${fiyatMetni} (${para(birimM2)}/m²) fiyata sahiptir.`;

  const ikinciCumle = `${ilan.bina_kat_sayisi} katlı binanın ${
    ilan.bulundugu_kat === 0 ? "zemin" : `${ilan.bulundugu_kat}.`
  } katında bulunan mülk ${ilan.bina_yasi} yaşında olup ${yonetmelik.kod} kapsamındadır ve ${ISINMA_TURU[ilan.isinma_turu].toLocaleLowerCase("tr-TR")} ile ısınmaktadır.`;

  const ucuncuCumle =
    olanaklar.length > 0
      ? `Öne çıkan avantajları arasında ${olanaklar.slice(0, 4).join(", ")} yer almaktadır.`
      : "";

  return [ilkCumle, ikinciCumle, ucuncuCumle].filter(Boolean).join(" ");
}

async function geminiIleOzetle(ilan: IlanPublic): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.warn("[Gemini İlan Özeti] GEMINI_API_KEY tanımlı değil.");
    return null;
  }

  const olanaklar = [
    ilan.asansor && "Asansör",
    ilan.otopark && "Otopark",
    ilan.site_icinde && "Site içinde",
    ilan.balkon && "Balkon",
    ilan.esyali && "Eşyalı",
    ilan.krediye_uygun && "Krediye uygun",
  ]
    .filter(Boolean)
    .join(", ");

  const prompt = [
    "Aşağıdaki emlak ilanını Türkçe olarak en fazla 2-3 kısa, akıcı ve objektif cümlede özetle.",
    "Sadece verilen bilgilere dayan, uydurma bilgi ekleme, başlık veya madde işareti kullanma:",
    `Başlık: ${ilan.baslik}`,
    `Tür: ${ISLEM_TURU[ilan.islem_turu]} ${EMLAK_TURU[ilan.emlak_turu]}`,
    `Konum: ${ilan.il} / ${ilan.ilce}${ilan.mahalle ? ` / ${ilan.mahalle}` : ""}`,
    `Fiyat: ${para(ilan.fiyat)}${ilan.islem_turu === "kiralik" ? " / ay" : ""}`,
    `Alan: ${ilan.m2_brut} m² brüt, ${ilan.m2_net} m² net`,
    `Oda & Kat: ${ilan.oda_sayisi}, ${ilan.bulundugu_kat}. kat / ${ilan.bina_kat_sayisi} katlı`,
    `Bina Yaşı & Isınma: ${ilan.bina_yasi} yıl, ${ISINMA_TURU[ilan.isinma_turu]}`,
    olanaklar ? `Olanaklar: ${olanaklar}` : null,
    ilan.aciklama ? `Açıklama: ${ilan.aciklama.slice(0, 600)}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);

  try {
    const res = await fetch(
      // gemini-3.8-flash bu istemde 60 sn zaman aşımına uğruyordu; özet hiç
      // görünmeden kural tabanlı yedeğe düşüyordu. flash-lite aynı işi
      // ~1 saniyede yapıyor.
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 2048,
          },
        }),
        signal: controller.signal,
      },
    );

    if (!res.ok) {
      const hataMetni = await res.text().catch(() => "");
      console.error("[Gemini İlan Özeti] API hatası:", res.status, hataMetni);
      return null;
    }
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const metin = json.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim();

    return metin && metin.length > 20 ? metin : null;
  } catch (err) {
    console.error("[Gemini İlan Özeti] Bağlantı/Zaman aşımı hatası:", err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function ilanOzetiUret(
  ilan: IlanPublic,
  mod: "ai" | "kural" = "ai",
): Promise<IlanOzetiSonucu> {
  if (mod === "kural") {
    return {
      baslik: "Akıllı Özet",
      kaynak: "kural",
      ozet: kuralTabanliOzet(ilan),
    };
  }

  const anahtar = `${ilan.id}:${ilan.updated_at}`;
  const kayitli = ONBELLEK.get(anahtar);
  if (kayitli && Date.now() - kayitli.zaman < TTL_MS) {
    return kayitli.sonuc;
  }

  const aiMetin = await geminiIleOzetle(ilan);
  const sonuc: IlanOzetiSonucu = aiMetin
    ? { baslik: "AI Özeti", kaynak: "gemini", ozet: aiMetin }
    : { baslik: "Akıllı Özet", kaynak: "kural", ozet: kuralTabanliOzet(ilan) };

  // Yalnızca Gemini başarılıysa uzun süre önbellekle; key sonradan eklenirse kural önbelleği engellemesin
  if (sonuc.kaynak === "gemini") {
    ONBELLEK.set(anahtar, { zaman: Date.now(), sonuc });
  }

  return sonuc;
}
