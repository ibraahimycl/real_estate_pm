import { cookies } from "next/headers";
import type { Randevu } from "@/types/database";

const IPTAL_ONEKI = "[Müşteri İptali";
const PANEL_CEREZ_ONEKI = "panel_gorulen_iptaller_";
const MUSTERI_CEREZ_ONEKI = "musteri_gorulen_iptaller_";

export function musteriIptalNotuOlustur(neden: string): string {
  return `${IPTAL_ONEKI}: ${neden}]`;
}

export function musteriIptaliMi(
  randevu: Pick<Randevu, "durum" | "musteri_notu">,
): boolean {
  return (
    randevu.durum === "iptal" &&
    Boolean(randevu.musteri_notu?.includes(IPTAL_ONEKI))
  );
}

export function panelNotuMetni(
  randevu: Pick<Randevu, "durum" | "musteri_notu">,
): string {
  const not = randevu.musteri_notu?.trim();
  if (!not) return "—";
  if (musteriIptaliMi(randevu)) {
    const satir = not.split("\n").find((s) => s.includes(IPTAL_ONEKI));
    return satir ?? not;
  }
  return not;
}

export function emlakciIptaliMi(
  randevu: Pick<Randevu, "durum" | "musteri_notu">,
): boolean {
  return randevu.durum === "iptal" && !musteriIptaliMi(randevu);
}

export function panelIptalCerezAdi(profilId: string): string {
  return `${PANEL_CEREZ_ONEKI}${profilId.slice(0, 8)}`;
}

export function musteriIptalCerezAdi(profilId: string): string {
  return `${MUSTERI_CEREZ_ONEKI}${profilId.slice(0, 8)}`;
}

async function cerezOku(ad: string): Promise<Record<string, string>> {
  const store = await cookies();
  const ham = store.get(ad)?.value;
  if (!ham) return {};
  try {
    const parsed = JSON.parse(ham);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
  } catch {
    // Bozuk çerez içeriğini yoksay
  }
  return {};
}

export async function gorulenIptalleriGetir(
  profilId: string,
): Promise<Record<string, string>> {
  return cerezOku(panelIptalCerezAdi(profilId));
}

export async function musteriGorulenIptalleriGetir(
  profilId: string,
): Promise<Record<string, string>> {
  return cerezOku(musteriIptalCerezAdi(profilId));
}

export function gorulmemisMusteriIptaliMi(
  randevu: Pick<Randevu, "id" | "durum" | "musteri_notu" | "updated_at">,
  gorulenler: Record<string, string>,
): boolean {
  if (!musteriIptaliMi(randevu)) return false;
  return gorulenler[randevu.id] !== randevu.updated_at;
}

export function gorulmemisEmlakciIptaliMi(
  randevu: Pick<Randevu, "id" | "durum" | "musteri_notu" | "updated_at">,
  gorulenler: Record<string, string>,
): boolean {
  if (!emlakciIptaliMi(randevu)) return false;
  return gorulenler[randevu.id] !== randevu.updated_at;
}
