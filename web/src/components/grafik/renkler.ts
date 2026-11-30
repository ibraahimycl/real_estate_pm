/** Aynı seri, bütün grafiklerde aynı renk rolünü kullanır. */
export const SERI_RENKLERI = {
  kiralik: "var(--color-grafik-kiralik)",
  satilik: "var(--color-grafik-satilik)",
} as const;

/** Tek serili grafiklerde kullanılan birinci yuva. */
export const TEK_SERI = SERI_RENKLERI.kiralik;
