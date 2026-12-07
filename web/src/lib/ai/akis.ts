import "server-only";

import type OpenAI from "openai";
import { aiIstemcisi, aiModeli } from "./openai";
import { danismanTalimati, type OturumBilgisi } from "./prompts";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { isyeriGetir } from "@/modules/isyeri/queries";
import {
  ARAC_TANIMLARI,
  ilanAra,
  ilanlariOzetle,
  talepKaydet,
  type IlanAramaArgumanlari,
  type TalepKayitArgumanlari,
} from "./araclar";
import { kuralTabanliYanit } from "./yedek";
import { gunlukKotaDoldu } from "./limitler";
import {
  bosSonucYaniti,
  iletisimPaylasildiMi,
  kisaDevreUygun,
} from "./bosSonuc";
import type { SohbetMesaji } from "./gorusme";

/**
 * AKIŞLI GÖRÜŞME
 *
 * Yanıtın tamamının hazır olmasını beklemek yerine model ürettikçe parça
 * parça gönderilir; kullanıcı yarım saniyede yazı görmeye başlar.
 *
 * Araç çağrıları da akışla alınır: model doğrudan cevap veriyorsa (araç
 * kullanmadan) metin anında akmaya başlar, araç kullanıyorsa önce araç
 * çalışır, sonuç modele verilir ve nihai metin akar.
 *
 * Ek olarak boş sonuç kısa devresi vardır: arama hiç kayıt döndürmediğinde
 * modele ikinci kez gidilmez, cümle yerel olarak kurulur (bkz. bosSonuc.ts).
 */

export type AkisOlayi =
  | { tip: "parca"; metin: string }
  | {
      tip: "son";
      tamYanit: string;
      aiKullanildi: boolean;
      talepKaydedildi: boolean;
    };

const ARAC_TUR_SINIRI = 4;

/** Akış sırasında biriken araç çağrısı parçaları. */
type AracBirikimi = {
  id: string;
  ad: string;
  argumanlar: string;
};

export async function* gorusmeAkisi(
  gorusmeId: string,
  gecmis: SohbetMesaji[],
  profilId: string | null,
): AsyncGenerator<AkisOlayi> {
  const istemci = (await gunlukKotaDoldu()) ? null : aiIstemcisi();

  // AI kullanılamıyorsa kural tabanlı yedek tek parça olarak gönderilir.
  if (!istemci) {
    const yedek = await kuralTabanliYanit(gecmis, gorusmeId, profilId);
    yield { tip: "parca", metin: yedek.yanit };
    yield {
      tip: "son",
      tamYanit: yedek.yanit,
      aiKullanildi: false,
      talepKaydedildi: yedek.talepKaydedildi,
    };
    return;
  }

  const ofis = await isyeriGetir();
  const unvan = ofis?.unvan?.trim() || "Emlak Ofisi";

  // Giriş yapmış kullanıcıyı danışmana tanıt: adını ve kayıtlı telefonunu
  // tekrar sormasın, mevcut numarayı teyit etsin.
  let oturum: OturumBilgisi = null;
  if (profilId) {
    const supabase = await sunucuIstemcisi();
    const { data } = await supabase
      .from("profiller")
      .select("ad, soyad, cep_telefon")
      .eq("id", profilId)
      .maybeSingle();
    if (data) {
      oturum = {
        adSoyad: `${data.ad} ${data.soyad}`.trim(),
        telefon: data.cep_telefon,
      };
    }
  }

  // Giriş yapmamış kullanıcıda iletişim bilgisi sorulmaz; bildirim
  // gönderilemeyeceği için kayıt da teklif edilmez.
  const iletisimVar = Boolean(oturum) || iletisimPaylasildiMi(gecmis);

  const mesajlar: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: danismanTalimati(unvan, oturum) },
    ...gecmis.map((m) => ({
      role: m.rol === "user" ? ("user" as const) : ("assistant" as const),
      content: m.icerik,
    })),
  ];

  let talepKaydedildi = false;

  for (let tur = 0; tur < ARAC_TUR_SINIRI; tur++) {
    const akis = await istemci.chat.completions.create({
      model: aiModeli(),
      temperature: 0.6,
      max_tokens: 500,
      tools: ARAC_TANIMLARI,
      messages: mesajlar,
      stream: true,
    });

    let metin = "";
    const aracBirikimi = new Map<number, AracBirikimi>();

    for await (const parca of akis) {
      const delta = parca.choices[0]?.delta;
      if (!delta) continue;

      // Düz metin: geldiği anda kullanıcıya iletilir.
      if (delta.content) {
        metin += delta.content;
        yield { tip: "parca", metin: delta.content };
      }

      // Araç çağrıları parça parça gelir; index'e göre biriktirilir.
      for (const cagri of delta.tool_calls ?? []) {
        const mevcut = aracBirikimi.get(cagri.index) ?? {
          id: "",
          ad: "",
          argumanlar: "",
        };
        if (cagri.id) mevcut.id = cagri.id;
        if (cagri.function?.name) mevcut.ad = cagri.function.name;
        if (cagri.function?.arguments) {
          mevcut.argumanlar += cagri.function.arguments;
        }
        aracBirikimi.set(cagri.index, mevcut);
      }
    }

    // Araç çağrısı yoksa yanıt tamamlanmıştır.
    if (aracBirikimi.size === 0) {
      const tam =
        metin.trim() ||
        "Üzgünüm, sizi tam anlayamadım. Nasıl bir yer aradığınızı anlatır mısınız?";
      if (!metin.trim()) yield { tip: "parca", metin: tam };
      yield {
        tip: "son",
        tamYanit: tam,
        aiKullanildi: true,
        talepKaydedildi,
      };
      return;
    }

    const cagrilar = [...aracBirikimi.values()];

    mesajlar.push({
      role: "assistant",
      content: metin || null,
      tool_calls: cagrilar.map((c) => ({
        id: c.id,
        type: "function" as const,
        function: { name: c.ad, arguments: c.argumanlar || "{}" },
      })),
    });

    for (const cagri of cagrilar) {
      let sonuc: string;
      try {
        const argumanlar = JSON.parse(cagri.argumanlar || "{}");

        if (cagri.ad === "ilan_ara") {
          const arama = argumanlar as IlanAramaArgumanlari;
          const { ilanlar } = await ilanAra(arama);

          // BOŞ SONUÇ KISA DEVRESİ: tek araç çağrısı ve hiç kayıt yoksa
          // modele ikinci kez gitmeden yanıtı burada kuruyoruz.
          if (
            ilanlar.length === 0 &&
            cagrilar.length === 1 &&
            kisaDevreUygun(arama)
          ) {
            const yanit = bosSonucYaniti(arama, iletisimVar, oturum);

            // Aynı cümleyi daha önce kurduysak kısa devreyi atla: kullanıcı
            // büyük ihtimalle bizi düzeltiyor ya da ekliyor, birebir aynı
            // yanıtı tekrarlamak bozuk görünür. Cevabı model kursun.
            const ayniyiSoylemisiz = gecmis.some(
              (m) => m.rol === "assistant" && m.icerik.trim() === yanit.trim(),
            );
            if (ayniyiSoylemisiz) {
              sonuc = ilanlariOzetle(ilanlar);
              mesajlar.push({
                role: "tool",
                tool_call_id: cagri.id,
                content: sonuc,
              });
              continue;
            }

            yield { tip: "parca", metin: yanit };
            yield {
              tip: "son",
              tamYanit: yanit,
              aiKullanildi: true,
              talepKaydedildi,
            };
            return;
          }

          sonuc = ilanlariOzetle(ilanlar);
        } else if (cagri.ad === "talep_kaydet") {
          const kayit = await talepKaydet(
            argumanlar as TalepKayitArgumanlari,
            gorusmeId,
            profilId,
          );
          if (kayit.basarili) talepKaydedildi = true;
          sonuc = kayit.mesaj;
        } else {
          sonuc = "Bilinmeyen araç.";
        }
      } catch (hata) {
        sonuc = `Araç çalıştırılamadı: ${
          hata instanceof Error ? hata.message : "bilinmeyen hata"
        }`;
      }

      mesajlar.push({
        role: "tool",
        tool_call_id: cagri.id,
        content: sonuc,
      });
    }
  }

  const sonCare =
    "Şu an isteğinizi işleyemedim. Dilerseniz kriterlerinizi tekrar yazar mısınız?";
  yield { tip: "parca", metin: sonCare };
  yield {
    tip: "son",
    tamYanit: sonCare,
    aiKullanildi: true,
    talepKaydedildi,
  };
}
