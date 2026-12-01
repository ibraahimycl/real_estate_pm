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

  if (args.ilce?.trim()) parcalar.push(`${args.ilce.trim()} bölgesinde`);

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
    Boolean(args.ilce?.trim()),
    Boolean(args.oda_sayilari?.length),
    Boolean(args.max_fiyat && args.max_fiyat > 0),
    Boolean(args.min_m2 && args.min_m2 > 0),
    Boolean(args.asansor || args.otopark || args.esyali),
  ].filter(Boolean).length;

  return belirginKriterler >= 2;
}

/**
 * Arama sonuçsuz kaldığında gösterilecek yanıt.
 * @param iletisimVar Müşteri telefonunu zaten paylaştıysa tekrar sorulmaz.
 */
export function bosSonucYaniti(
  args: IlanAramaArgumanlari,
  iletisimVar: boolean,
): string {
  const kapanis = iletisimVar
    ? "İsterseniz bu kriterleri kaydedeyim; uygun bir ilan düştüğünde size haber verelim. Kaydedeyim mi?"
    : "İsterseniz adınızı ve telefonunuzu alıp kriterlerinizi kaydedeyim; uygun bir ilan düştüğünde ilk siz haberdar olun. Kaydedeyim mi?";

  return `Şu anda ${butceOnEki(args)}${arananOzeti(args)} portföyümüzde bulunmuyor. ${kapanis}`;
}

/**
 * Konuşma geçmişinde telefon numarası paylaşılmış mı?
 * Paylaşılmışsa boş sonuç yanıtında iletişim bilgisi tekrar istenmez.
 */
export function iletisimPaylasildiMi(gecmis: { icerik: string }[]): boolean {
  const metin = gecmis.map((m) => m.icerik).join(" ");
  return /0?5\d{9}/.test(metin.replace(/[\s()\-.]/g, ""));
}
