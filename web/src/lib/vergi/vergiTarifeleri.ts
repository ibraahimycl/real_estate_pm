/**
 * VERSİYONLANMIŞ TÜRKİYE VERGİ VE MEVZUAT PARAMETRELERİ
 *
 * Tüm tutarlar Gelir İdaresi Başkanlığı (GİB) genel tebliğlerinden alınmıştır.
 * UI bileşenlerinde sabit değer tutulmaz; hesaplamalar bu merkezi tablodan beslenir.
 */

export type VergiDilimi = {
  ustSinir: number | null; // null = üst sınır yok (%40 dilimi)
  oran: number; // 0.15 .. 0.40
};

export type YillikVergiYapilandirmasi = {
  yil: number;
  teblig: string;
  kaynakUrl: string;
  degerArtisIstisnasi: number; // GVK Mükerrer 80/6 yıllık istisna (TL)
  yiUfeEsikOrani: number; // GVK Mükerrer 81: %10 (0.10)
  ucretDisiDilimler: readonly VergiDilimi[];
};

export const VERGI_TARIFELERI: Record<number, YillikVergiYapilandirmasi> = {
  2024: {
    yil: 2024,
    teblig: "324 Seri No.lu Gelir Vergisi Genel Tebliği",
    kaynakUrl: "https://www.gib.gov.tr/",
    degerArtisIstisnasi: 87_000,
    yiUfeEsikOrani: 0.1,
    ucretDisiDilimler: [
      { ustSinir: 110_000, oran: 0.15 },
      { ustSinir: 230_000, oran: 0.2 },
      { ustSinir: 580_000, oran: 0.27 },
      { ustSinir: 3_000_000, oran: 0.35 },
      { ustSinir: null, oran: 0.4 },
    ],
  },
  2025: {
    yil: 2025,
    teblig: "329 Seri No.lu Gelir Vergisi Genel Tebliği",
    kaynakUrl: "https://www.gib.gov.tr/",
    degerArtisIstisnasi: 120_000,
    yiUfeEsikOrani: 0.1,
    ucretDisiDilimler: [
      { ustSinir: 158_000, oran: 0.15 },
      { ustSinir: 330_000, oran: 0.2 },
      { ustSinir: 800_000, oran: 0.27 },
      { ustSinir: 4_300_000, oran: 0.35 },
      { ustSinir: null, oran: 0.4 },
    ],
  },
  2026: {
    yil: 2026,
    teblig: "332 Seri No.lu Gelir Vergisi Genel Tebliği",
    kaynakUrl: "https://www.gib.gov.tr/",
    degerArtisIstisnasi: 150_000,
    yiUfeEsikOrani: 0.1,
    ucretDisiDilimler: [
      { ustSinir: 190_000, oran: 0.15 },
      { ustSinir: 400_000, oran: 0.2 },
      { ustSinir: 1_000_000, oran: 0.27 },
      { ustSinir: 5_300_000, oran: 0.35 },
      { ustSinir: null, oran: 0.4 },
    ],
  },
};

/**
 * Taşınmaz Ticareti Hakkında Yönetmelik ve Harçlar Kanunu oranları.
 * Ticari oranlar yasal tavanı gösterir; taraflar daha düşük oran kararlaştırabilir.
 */
export const EMLAK_MEVZUAT_ORANLARI = {
  tapuHarciAliciOrani: 0.02, // Binde 20 (%2)
  tapuHarciSaticiOrani: 0.02, // Binde 20 (%2)
  tapuDonerSermayeTahmini: 5_324, // 2026 tahmini (bölgesel katsayıya göre değişir)
  satisKomisyonYasalTavan: 0.04, // KDV hariç satış bedelinin en fazla %4'ü
  kiralamaKomisyonYasalTavanAy: 1, // KDV hariç en fazla 1 aylık kira bedeli
  hizmetBedeliKdvOrani: 0.2, // %20 KDV
};

/**
 * TÜİK Yİ-ÜFE (2003=100) referans aylık endeks serisi (2020-01 .. 2025-12).
 * Eksik veya gelecek aylar uydurulmaz; bulunmayan aylar kullanıcıdan açıkça istenir.
 */
export const YI_UFE_REFERANS: Record<string, number> = {
  "2020-01": 462.42, "2020-02": 464.64, "2020-03": 468.69, "2020-04": 474.69,
  "2020-05": 482.02, "2020-06": 485.37, "2020-07": 490.33, "2020-08": 501.85,
  "2020-09": 515.13, "2020-10": 533.44, "2020-11": 555.18, "2020-12": 568.27,
  "2021-01": 583.38, "2021-02": 590.52, "2021-03": 614.93, "2021-04": 641.63,
  "2021-05": 666.79, "2021-06": 693.54, "2021-07": 710.61, "2021-08": 730.28,
  "2021-09": 741.58, "2021-10": 780.45, "2021-11": 858.43, "2021-12": 1022.25,
  "2022-01": 1129.03, "2022-02": 1210.60, "2022-03": 1321.90, "2022-04": 1423.27,
  "2022-05": 1548.01, "2022-06": 1652.75, "2022-07": 1738.21, "2022-08": 1780.13,
  "2022-09": 1865.09, "2022-10": 2011.15, "2022-11": 2026.08, "2022-12": 2021.19,
  "2023-01": 2105.13, "2023-02": 2138.04, "2023-03": 2147.40, "2023-04": 2164.94,
  "2023-05": 2178.99, "2023-06": 2320.72, "2023-07": 2511.75, "2023-08": 2659.60,
  "2023-09": 2749.98, "2023-10": 2803.29, "2023-11": 2882.04, "2023-12": 2915.02,
  "2024-01": 3035.59, "2024-02": 3149.03, "2024-03": 3252.66, "2024-04": 3369.98,
  "2024-05": 3436.02, "2024-06": 3483.25, "2024-07": 3550.90, "2024-08": 3610.42,
  "2024-09": 3660.05, "2024-10": 3707.28, "2024-11": 3731.76, "2024-12": 3746.52,
  "2025-01": 3861.20, "2025-02": 3943.05, "2025-03": 4017.18, "2025-04": 4128.05,
  "2025-05": 4230.42, "2025-06": 4334.48, "2025-07": 4409.46, "2025-08": 4518.81,
  "2025-09": 4632.68, "2025-10": 4708.19, "2025-11": 4747.74, "2025-12": 4783.35,
};
