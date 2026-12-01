/**
 * Merkezi Apache ECharts Görselleştirme Teması (Airbnb Host + Stripe Analytics + Zillow Blue).
 * Tüm yönetim paneli grafikleri bu semantik renk ve tipografi sözlüğünü paylaşır.
 */
export const ANALITIK_RENKLER = {
  marka: "#006AFF", // Zillow blue — aktif portföy / kiralık / ana vurgu
  markaKoyu: "#0041D9",
  markaAcik: "#DCEAFF",
  koyu: "#111116", // Obsidian — satılık / ikincil ana seri
  rausch: "#FF385C", // Airbnb Rausch — karşılanamayan talep / fırsat boşluğu / uyarı
  rauschAcik: "#FFF0F3",
  basari: "#007A45", // Gelir / onaylanan / hedef uyumu
  basariAcik: "#E8F5EE",
  uyari: "#D97706", // Bekleyen / orta baskı
  uyariAcik: "#FFF6E5",
  metin: "#222222",
  metinIkincil: "#555859",
  metinSilik: "#717171",
  cizgi: "#EBEBEB",
  cizgiKoyu: "#DDDDDD",
  yuzeyAlt: "#F7F7F7",
} as const;

export const TREEMAP_PALETI = [
  "#0041D9",
  "#111116",
  "#006AFF",
  "#007A45",
  "#475569",
  "#D97706",
  "#FF385C",
];

/** Türkçe kısa para formatlayıcı (grafik eksenleri için). */
export function kisaTL(deger: number): string {
  if (Math.abs(deger) >= 1_000_000) {
    return `₺${(deger / 1_000_000).toFixed(1).replace(".", ",")}M`;
  }
  if (Math.abs(deger) >= 1_000) {
    return `₺${Math.round(deger / 1_000).toLocaleString("tr-TR")}B`;
  }
  return `₺${Math.round(deger).toLocaleString("tr-TR")}`;
}

export function tamTL(deger: number): string {
  return `₺${Math.round(deger).toLocaleString("tr-TR")}`;
}

export function sayiTR(deger: number): string {
  return Math.round(deger).toLocaleString("tr-TR");
}

/** Stripe tarzı net, yüksek okunaklı ECharts tooltip taban konfigürasyonu. */
export const TEMEL_TOOLTIP = {
  backgroundColor: "#111116",
  borderColor: "#2A2A37",
  borderWidth: 1,
  padding: [10, 14],
  textStyle: {
    color: "#FFFFFF",
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    fontSize: 12.5,
  },
  extraCssText:
    "border-radius: 12px; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);",
};

export const TEMEL_EKSEN_STILI = {
  axisLine: { lineStyle: { color: ANALITIK_RENKLER.cizgiKoyu } },
  axisTick: { show: false },
  axisLabel: {
    color: ANALITIK_RENKLER.metinSilik,
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    fontSize: 11.5,
  },
  splitLine: { lineStyle: { color: ANALITIK_RENKLER.cizgi, type: "dashed" as const } },
};
