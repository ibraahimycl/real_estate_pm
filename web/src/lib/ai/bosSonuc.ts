import "server-only";

import { para } from "@/lib/bicim";
import { ISLEM_TURU } from "@/lib/etiketler";
import type { IlanAramaArgumanlari } from "./araclar";

/**
 * BOŞ SONUÇ KISA DEVRESİ
 *
 * Arama hiç kayıt döndürmediğinde modele ikinci kez gitmeye gerek yoktur:
 * söylenecek şey bellidir ve kriterler zaten elimizdedir. İkinci OpenAI
 * çağrısı atlanarak yanıt süresi kısalır.
 *
 * Cümle, aranan kriterlerden kurulur; sabit bir "kayıt bulunamadı" ifadesi
 * kullanılmaz. Yer adlarına bulunma eki (-da/-de/-nda) eklemek Türkçede
 * güvenilir biçimde otomatikleştirilemediği için ("Çankaya'da" ama
 * "Gölbaşı'nda") ilçe adı her zaman "<ad> bölgesinde" kalıbıyla yazılır.
 */

/** "Gölbaşı bölgesinde 2+1 kiralık, asansörlü bir yer" gibi bir öbek kurar. */
function arananOzeti(args: IlanAramaArgumanlari): string {
  const parcalar: string[] = [];

  // Mahalle verilmişse konum olarak o söylenir; kullanıcı "Fahri Korutürk
  // mahallesi" dediğinde cevapta başka bir ilçe adı duymamalı.
  const mahalle = args.mahalle?.trim();
  const ilce = args.ilce?.trim();
  // Model mahalle adını bazen ilce alanına yazdığı için ikisi aynıysa tek
  // kez söylenir. "bölgesinde" bilinçli olarak nötr: hem ilçe hem mahalle
  // için doğru, ayrıca Türkçe bulunma eki sorununu da çözüyor.
  if (mahalle && ilce && mahalle.toLocaleLowerCase("tr") !== ilce.toLocaleLowerCase("tr")) {
    parcalar.push(`${ilce} ${mahalle} bölgesinde`);
  } else if (mahalle || ilce) {
    parcalar.push(`${mahalle || ilce} bölgesinde`);
  }

  const odalar = args.oda_sayilari?.filter((o) => /^\d+\+\d+$/.test(o)) ?? [];
  if (odalar.length === 1) parcalar.push(odalar[0]);
  else if (odalar.length > 1) parcalar.push(odalar.join(" veya "));

  if (args.islem_turu) {
    parcalar.push(ISLEM_TURU[args.islem_turu].toLocaleLowerCase("tr"));
  }

  if (args.min_m2 && args.min_m2 > 0) {
    parcalar.push(`en az ${args.min_m2} m²`);
  }

  const nitelikler = [
    args.asansor && "asansörlü",
    args.otopark && "otoparklı",
    args.esyali && "eşyalı",
  ].filter(Boolean) as string[];

  if (nitelikler.length === 1) parcalar.push(nitelikler[0]);
  else if (nitelikler.length > 1) {
    parcalar.push(
      `${nitelikler.slice(0, -1).join(", ")} ve ${nitelikler.at(-1)}`,
    );
  }

  parcalar.push("bir yer");
  return parcalar.join(" ");
}

/** Cümlenin başına gelen bütçe ifadesi: "25.000 TL bütçeyle ". */
function butceOnEki(args: IlanAramaArgumanlari): string {
  if (args.max_fiyat && args.max_fiyat > 0) {
    return `${para(args.max_fiyat)} bütçeyle `;
  }
  return "";
}

/**
 * Kısa devre bu arama için uygun mu?
 *
 * Yalnızca işlem türü verilmişse ("kiralık var mı?") sonuç boş dönse bile
 * "kiralık bir yer bulunmuyor" demek yanıltıcı olur — portföyde onlarca
 * kayıt vardır, arama büyük ihtimalle başka bir nedenle boş dönmüştür.
 * Bu durumda cümleyi modelin kurması daha doğrudur.
 */
export function kisaDevreUygun(args: IlanAramaArgumanlari): boolean {
  const belirginKriterler = [
    Boolean(args.ilce?.trim() || args.mahalle?.trim()),
    Boolean(args.oda_sayilari?.length),
    Boolean(args.max_fiyat && args.max_fiyat > 0),
    Boolean(args.min_m2 && args.min_m2 > 0),
    Boolean(args.asansor || args.otopark || args.esyali),
  ].filter(Boolean).length;

  return belirginKriterler >= 2;
}

/**
 * Arama sonuçsuz kaldığında gösterilecek yanıt.
 *
 * Kapanış cümlesi arayanın durumuna göre değişir:
 *  - Giriş yapmış: adıyla hitap edilir, kayıtlı numarası teyit edilir.
 *  - Telefonunu konuşmada paylaşmış: doğrudan kayıt teklif edilir.
 *  - Giriş yapmamış: bildirim gönderilemeyeceği için üyelik önerilir.
 */
export function bosSonucYaniti(
  args: IlanAramaArgumanlari,
  iletisimVar: boolean,
  oturum?: { adSoyad: string; telefon: string } | null,
): string {
  const bulunmuyor = `Şu anda ${butceOnEki(args)}${arananOzeti(args)} portföyümüzde bulunmuyor.`;

  if (oturum) {
    const ad = oturum.adSoyad.split(" ")[0];
    return `${ad}, ${bulunmuyor.charAt(0).toLocaleLowerCase("tr")}${bulunmuyor.slice(1)} Uygun bir ilan düştüğünde ${oturum.telefon} numarasından size haber verelim mi?`;
  }

  if (iletisimVar) {
    return `${bulunmuyor} İsterseniz bu kriterleri kaydedeyim; uygun bir ilan düştüğünde size haber verelim. Kaydedeyim mi?`;
  }

  return `${bulunmuyor} Aradığınız kriterlerde bir ilan düştüğünde size haber verebilmem için üyelik gerekiyor; hesap oluşturup giriş yaparsanız uygun ilan girildiği anda size bildirim gönderirim.`;
}

/**
 * Konuşma geçmişinde telefon numarası paylaşılmış mı?
 * Paylaşılmışsa boş sonuç yanıtında iletişim bilgisi tekrar istenmez.
 */
export function iletisimPaylasildiMi(gecmis: { icerik: string }[]): boolean {
  const metin = gecmis.map((m) => m.icerik).join(" ");
  return /0?5\d{9}/.test(metin.replace(/[\s()\-.]/g, ""));
}
