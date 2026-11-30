/**
 * Türkiye'nin 81 ili ve başlıca ilçeleri için coğrafi koordinat veri seti.
 * Hem müşteri haritası (TurkiyeHaritasi) hem yönetim paneli istihbarat haritası
 * hem de tüm il/konum seçicileri bu merkezi kaynaktan beslenir.
 */

export type Koordinat = [number, number]; // [enlem (lat), boylam (lng)]

export const TURKIYE_MERKEZ: Koordinat = [39.05, 35.15];
export const TURKIYE_SINIRLARI: [Koordinat, Koordinat] = [
  [35.75, 25.8],
  [42.25, 44.85],
];

export const IL_KOORDINATLARI: Record<string, Koordinat> = {
  Adana: [37.0, 35.3213],
  Adıyaman: [37.7648, 38.2786],
  Afyonkarahisar: [38.7507, 30.5567],
  Ağrı: [39.7191, 43.0503],
  Aksaray: [38.3687, 34.037],
  Amasya: [40.6499, 35.8353],
  Ankara: [39.9334, 32.8597],
  Antalya: [36.8969, 30.7133],
  Ardahan: [41.1105, 42.7022],
  Artvin: [41.1828, 41.8183],
  Aydın: [37.856, 27.8416],
  Balıkesir: [39.6484, 27.8826],
  Bartın: [41.6344, 32.3375],
  Batman: [37.8812, 41.1351],
  Bayburt: [40.2552, 40.2249],
  Bilecik: [40.1451, 29.9799],
  Bingöl: [38.8855, 40.4966],
  Bitlis: [38.4006, 42.1095],
  Bolu: [40.7392, 31.6089],
  Burdur: [37.7203, 30.2908],
  Bursa: [40.1885, 29.061],
  Çanakkale: [40.1553, 26.4142],
  Çankırı: [40.6013, 33.6134],
  Çorum: [40.5506, 34.9556],
  Denizli: [37.7765, 29.0864],
  Diyarbakır: [37.9144, 40.2306],
  Düzce: [40.8438, 31.1565],
  Edirne: [41.6818, 26.5623],
  Elazığ: [38.681, 39.2264],
  Erzincan: [39.75, 39.5],
  Erzurum: [39.9043, 41.2679],
  Eskişehir: [39.7767, 30.5206],
  Gaziantep: [37.0662, 37.3833],
  Giresun: [40.9128, 38.3895],
  Gümüşhane: [40.4603, 39.4814],
  Hakkari: [37.5833, 43.7333],
  Hatay: [36.2023, 36.1613],
  Iğdır: [39.9237, 44.045],
  Isparta: [37.7648, 30.5566],
  İstanbul: [41.0082, 28.9784],
  İzmir: [38.4237, 27.1428],
  Kahramanmaraş: [37.5858, 36.9371],
  Karabük: [41.2061, 32.6204],
  Karaman: [37.1759, 33.2287],
  Kars: [40.6167, 43.1],
  Kastamonu: [41.3887, 33.7827],
  Kayseri: [38.7312, 35.4787],
  Kırıkkale: [39.8468, 33.5153],
  Kırklareli: [41.7333, 27.2167],
  Kırşehir: [39.1425, 34.1709],
  Kilis: [36.7184, 37.1212],
  Kocaeli: [40.7654, 29.9408],
  Konya: [37.8746, 32.4932],
  Kütahya: [39.4167, 29.9833],
  Malatya: [38.3552, 38.3095],
  Manisa: [38.6191, 27.4289],
  Mardin: [37.3212, 40.7245],
  Mersin: [36.8121, 34.6415],
  Muğla: [37.2153, 28.3636],
  Muş: [38.7432, 41.5064],
  Nevşehir: [38.6244, 34.7239],
  Niğde: [37.9667, 34.6833],
  Ordu: [40.9839, 37.8764],
  Osmaniye: [37.0742, 36.2478],
  Rize: [41.0201, 40.5234],
  Sakarya: [40.7569, 30.3781],
  Samsun: [41.2867, 36.33],
  Siirt: [37.9333, 41.95],
  Sinop: [42.0231, 35.1531],
  Sivas: [39.7477, 37.0179],
  Şanlıurfa: [37.1591, 38.7969],
  Şırnak: [37.5164, 42.4611],
  Tekirdağ: [40.9833, 27.5167],
  Tokat: [40.3167, 36.55],
  Trabzon: [41.0027, 39.7168],
  Tunceli: [39.1079, 39.5401],
  Uşak: [38.6823, 29.4082],
  Van: [38.4891, 43.4089],
  Yalova: [40.65, 29.2667],
  Yozgat: [39.8181, 34.8147],
  Zonguldak: [41.4564, 31.7987],
};

export const TURKIYE_ILLERI: string[] = Object.keys(IL_KOORDINATLARI).sort((a, b) =>
  a.localeCompare(b, "tr"),
);

/** Başlıca büyükşehir ilçelerinin hassas koordinatları ("il|ilce" norm anahtarı). */
const ILCE_KOORDINATLARI: Record<string, Koordinat> = {
  // Ankara
  "ankara|çankaya": [39.9035, 32.8597],
  "ankara|keçiören": [39.9969, 32.8635],
  "ankara|yenimahalle": [39.9696, 32.7855],
  "ankara|etimesgut": [39.9462, 32.6665],
  "ankara|gölbaşı": [39.7932, 32.8058],
  "ankara|mamak": [39.9278, 32.9272],
  "ankara|altındağ": [39.9548, 32.8898],
  "ankara|sincan": [39.9722, 32.5784],
  "ankara|pursaklar": [40.0398, 32.9006],
  "ankara|polatlı": [39.5842, 32.1472],
  // İstanbul
  "istanbul|kadıköy": [40.9819, 29.0576],
  "istanbul|beşiktaş": [41.043, 29.0094],
  "istanbul|şişli": [41.0602, 28.9877],
  "istanbul|üsküdar": [41.0234, 29.0152],
  "istanbul|sarıyer": [41.1669, 29.0503],
  "istanbul|bakırköy": [40.9808, 28.8772],
  "istanbul|ataşehir": [40.9923, 29.1244],
  "istanbul|beyoğlu": [41.0369, 28.9775],
  "istanbul|maltepe": [40.9339, 29.1311],
  "istanbul|kartal": [40.8998, 29.1936],
  "istanbul|pendik": [40.8794, 29.2581],
  "istanbul|ümraniye": [41.0166, 29.0947],
  "istanbul|beylikdüzü": [41.001, 28.6419],
  "istanbul|başakşehir": [41.0938, 28.802],
  "istanbul|bahçelievler": [41.0021, 28.8594],
  "istanbul|fatih": [41.0186, 28.9398],
  // İzmir
  "izmir|konak": [38.4189, 27.1287],
  "izmir|karşıyaka": [38.4561, 27.1114],
  "izmir|bornova": [38.4697, 27.2137],
  "izmir|buca": [38.3887, 27.1753],
  "izmir|bayraklı": [38.4622, 27.1667],
  "izmir|urla": [38.3229, 26.7647],
  "izmir|çeşme": [38.3228, 26.3064],
  "izmir|güzelbahçe": [38.3714, 26.8906],
  "izmir|narlıdere": [38.3961, 27.0014],
  // Antalya
  "antalya|muratpaşa": [36.8841, 30.7056],
  "antalya|konyaaltı": [36.8686, 30.6373],
  "antalya|kepez": [36.9355, 30.7131],
  "antalya|alanya": [36.5438, 31.9998],
  "antalya|kaş": [36.2018, 29.6377],
  "antalya|kemer": [36.5978, 30.5608],
  "antalya|manavgat": [36.7867, 31.4431],
  // Bursa
  "bursa|nilüfer": [40.2128, 28.9436],
  "bursa|osmangazi": [40.195, 29.06],
  "bursa|yıldırım": [40.185, 29.105],
  "bursa|mudanya": [40.3755, 28.8822],
  // Muğla
  "muğla|bodrum": [37.0344, 27.4305],
  "muğla|fethiye": [36.6512, 29.1231],
  "muğla|marmaris": [36.855, 28.2742],
  "muğla|datça": [36.7263, 27.6852],
  // Diğer büyükşehirler
  "eskişehir|odunpazarı": [39.7667, 30.5256],
  "eskişehir|tepebaşı": [39.7844, 30.502],
  "kocaeli|izmit": [40.7654, 29.9408],
  "kocaeli|gebze": [40.8028, 29.4307],
  "trabzon|ortahisar": [41.0015, 39.7178],
  "trabzon|yomra": [40.9558, 39.8586],
  "samsun|atakum": [41.3324, 36.2699],
  "samsun|ilkadım": [41.2867, 36.33],
  "mersin|yenişehir": [36.7798, 34.5681],
  "mersin|mezitli": [36.7536, 34.5258],
  "adana|çukurova": [37.058, 35.28],
  "adana|seyhan": [36.9914, 35.3308],
  "gaziantep|şehitkamil": [37.09, 37.38],
  "gaziantep|şahinbey": [37.04, 37.37],
  "konya|selçuklu": [37.91, 32.49],
  "konya|meram": [37.84, 32.45],
  "kayseri|melikgazi": [38.73, 35.51],
  "kayseri|kocasinan": [38.75, 35.46],
};

function norm(s?: string | null): string {
  return (s ?? "").trim().toLocaleLowerCase("tr-TR");
}

const IL_NORM_HARITA = new Map<string, Koordinat>(
  Object.entries(IL_KOORDINATLARI).map(([il, k]) => [norm(il), k]),
);

const ILCE_SADE_HARITA = new Map<string, Koordinat>(
  Object.entries(ILCE_KOORDINATLARI).map(([anahtar, k]) => [
    anahtar.split("|")[1],
    k,
  ]),
);

/**
 * Bir il + ilçe çifti için Türkiye üzerindeki gerçek enlem/boylam koordinatını döner.
 * Aynı konumda birden fazla ilan varsa üst üste binmemesi için deterministik mikro spiral uygular.
 */
export function konumKoordinati(
  il?: string | null,
  ilce?: string | null,
  sira = 0,
): Koordinat {
  const nIl = norm(il);
  const nIlce = norm(ilce);

  const temel: Koordinat =
    (nIl && nIlce ? ILCE_KOORDINATLARI[`${nIl}|${nIlce}`] : undefined) ??
    (nIlce ? ILCE_SADE_HARITA.get(nIlce) : undefined) ??
    (nIl ? IL_NORM_HARITA.get(nIl) : undefined) ??
    TURKIYE_MERKEZ;

  if (sira === 0) return temel;

  const aci = (sira * 137.5 * Math.PI) / 180;
  const yaricap = 0.0085 + Math.floor(sira / 6) * 0.0065;
  return [
    temel[0] + Math.sin(aci) * yaricap * 0.72,
    temel[1] + Math.cos(aci) * yaricap,
  ];
}
