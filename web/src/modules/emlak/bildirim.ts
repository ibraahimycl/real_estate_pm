import { cookies } from "next/headers";
import type { Emlak } from "@/types/database";

const CEREZ_ONEKI = "okunan_ilan_bildirimleri_";

export function okunanIlanCerezAdi(profilId: string): string {
  return `${CEREZ_ONEKI}${profilId.slice(0, 8)}`;
}

export async function okunanIlanlariGetir(
  profilId: string,
): Promise<Record<string, string>> {
  const store = await cookies();
  const ham = store.get(okunanIlanCerezAdi(profilId))?.value;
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

/**
 * Onay bekleyen (danışmanı atanmamış pasif) dışındaki ilanlar onaylanmış
 * veya güncellenmiş sayılır; son güncellenme zamanı okunanlar çerezinde yoksa
 * "Yeni" bildirimi olarak kabul edilir.
 */
export function ilanBildirimiOkunmamisMi(
  ilan: Pick<Emlak, "id" | "durum" | "danisman_id" | "updated_at">,
  okunanlar: Record<string, string>,
): boolean {
  const onayBekliyor = ilan.durum === "pasif" && !ilan.danisman_id;
  if (onayBekliyor) return false;
  return okunanlar[ilan.id] !== ilan.updated_at;
}
