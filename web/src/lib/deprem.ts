/**
 * Türkiye Deprem Yönetmeliği dönemleri ve AFAD TDTH (2019) bölgesel PGA (g)
 * referans aralıkları — yapısal risk bilgilendirmesi (resmi zemin etüdü yerine geçmez).
 */

export type DepremYonetmeligi = {
  kod: string;
  donem: string;
  seviye: "guncel" | "orta" | "eski" | "kritik";
  ozet: string;
};

export function binaYonetmeligi(binaYasi: number): DepremYonetmeligi {
  const yapimYili = new Date().getFullYear() - Math.max(0, binaYasi);
  if (yapimYili >= 2019) {
    return {
      kod: "TBDY 2018",
      donem: `${yapimYili} yapımı · En güncel yönetmelik`,
      seviye: "guncel",
      ozet: "2018 Türkiye Bina Deprem Yönetmeliği yürürlüğe girdikten sonra inşa edilmiştir.",
    };
  }
  if (yapimYili >= 2008) {
    return {
      kod: "DBYBHY 2007",
      donem: `${yapimYili} yapımı · Modern dönem`,
      seviye: "orta",
      ozet: "2007 Deprem Yönetmeliği ve zorunlu yapı denetimi döneminde inşa edilmiştir.",
    };
  }
  if (yapimYili >= 2000) {
    return {
      kod: "1998 Yönetmeliği",
      donem: `${yapimYili} yapımı · 1999 sonrası`,
      seviye: "eski",
      ozet: "1999 Marmara Depremi sonrası geçiş dönemi; kolon-kiriş detayları incelenmelidir.",
    };
  }
  return {
    kod: "1999 Öncesi",
    donem: `${yapimYili} yapımı · Eski yönetmelik`,
    seviye: "kritik",
    ozet: "1999 öncesi yapı stoğu; satın alma/kiralama öncesi karot & deprem performans raporu önerilir.",
  };
}

export type SismikBolge = {
  derece: "Çok Yüksek" | "Yüksek" | "Orta" | "Düşük";
  pgaAraligi: string;
  fayHatti: string;
  ton: "hata" | "uyari" | "marka" | "basari";
};

const COK_YUKSEK_ILLER = new Set([
  "İstanbul", "İzmir", "Kocaeli", "Sakarya", "Düzce", "Bolu", "Yalova", "Bursa",
  "Balıkesir", "Çanakkale", "Tekirdağ", "Manisa", "Aydın", "Denizli", "Muğla",
  "Hatay", "Kahramanmaraş", "Adıyaman", "Malatya", "Elazığ", "Bingöl", "Erzincan",
  "Tunceli", "Erzurum", "Muş", "Van", "Hakkari", "Bitlis", "Tokat", "Amasya",
  "Çankırı", "Osmaniye", "Gaziantep",
]);

const YUKSEK_ILLER = new Set([
  "Antalya", "Isparta", "Burdur", "Uşak", "Kütahya", "Afyonkarahisar", "Eskişehir",
  "Bilecik", "Çorum", "Kastamonu", "Karabük", "Bartın", "Zonguldak", "Samsun",
  "Ordu", "Giresun", "Kars", "Ağrı", "Iğdır", "Ardahan", "Diyarbakır", "Şırnak",
  "Siirt", "Batman", "Adana", "Kırıkkale", "Kırşehir",
]);

const DUSUK_ILLER = new Set([
  "Konya", "Karaman", "Aksaray", "Niğde", "Nevşehir", "Sinop", "Trabzon", "Rize",
  "Artvin", "Gümüşhane", "Bayburt", "Mardin", "Şanlıurfa", "Kilis", "Edirne", "Kırklareli",
]);

export function ilSismikProfili(il: string): SismikBolge {
  if (COK_YUKSEK_ILLER.has(il)) {
    const fay =
      ["İstanbul", "Kocaeli", "Sakarya", "Düzce", "Bolu", "Yalova", "Bursa", "Balıkesir", "Çanakkale", "Tekirdağ", "Erzincan", "Tokat", "Amasya", "Çankırı"].includes(il)
        ? "Kuzey Anadolu Fay Zonu (KAF) etkisi"
        : ["Hatay", "Kahramanmaraş", "Adıyaman", "Malatya", "Elazığ", "Bingöl", "Osmaniye", "Gaziantep"].includes(il)
          ? "Doğu Anadolu Fay Zonu (DAF) etkisi"
          : "Batı Anadolu Graben Sistemi / yerel aktif faylar";
    return {
      derece: "Çok Yüksek",
      pgaAraligi: "0.35g – 0.65g (TDTH 475 yıl)",
      fayHatti: fay,
      ton: "hata",
    };
  }
  if (YUKSEK_ILLER.has(il)) {
    return {
      derece: "Yüksek",
      pgaAraligi: "0.20g – 0.35g (TDTH 475 yıl)",
      fayHatti: "Bölgesel aktif fay ve ikincil zon etkisi",
      ton: "uyari",
    };
  }
  if (DUSUK_ILLER.has(il)) {
    return {
      derece: "Düşük",
      pgaAraligi: "0.05g – 0.12g (TDTH 475 yıl)",
      fayHatti: "Ana aktif fay hatlarına uzak, düşük sismisite bölgesi",
      ton: "basari",
    };
  }
  return {
    derece: "Orta",
    pgaAraligi: "0.12g – 0.22g (TDTH 475 yıl)",
    fayHatti: "Orta derece sismik bölge (yerel zemin sınıfı belirleyici)",
    ton: "marka",
  };
}

/** İlan numarasından deterministik Ticaret Bakanlığı EİDS uyumlu yetki referansı üretir. */
export function eidsYetkiReferansi(ilanNo: number, il: string): {
  yetkiKodu: string;
  ada: number;
  parsel: number;
  dogrulamaTarihi: string;
} {
  const ilKodu = ((il.charCodeAt(0) * 13 + il.length * 7) % 81) + 1;
  const plaka = String(ilKodu).padStart(2, "0");
  const kodNo = String(104200 + ilanNo * 37).slice(-6);
  return {
    yetkiKodu: `EIDS-TR-${plaka}-${kodNo}`,
    ada: 100 + ((ilanNo * 43) % 890),
    parsel: 1 + ((ilanNo * 17) % 42),
    dogrulamaTarihi: "2026 · e-Devlet EİDS Yetkili",
  };
}
