import "server-only";

import { yoneticiIstemcisi } from "@/lib/supabase/admin";

export type SohbetMesaji = { rol: "user" | "assistant"; icerik: string };

/** Görüşme ve mesajlarını veri tabanına yazar. */
export async function mesajiKaydet(
  gorusmeId: string,
  rol: "user" | "assistant" | "system",
  icerik: string,
): Promise<void> {
  const admin = yoneticiIstemcisi();
  await admin
    .from("gorusme_mesajlari")
    .insert({ gorusme_id: gorusmeId, rol, icerik });
}

export async function gorusmeBaslat(profilId: string | null): Promise<string> {
  const admin = yoneticiIstemcisi();
  const { data } = await admin
    .from("gorusmeler")
    .insert({ profil_id: profilId })
    .select("id")
    .single();
  return data!.id;
}

export async function gorusmeGecmisi(
  gorusmeId: string,
): Promise<SohbetMesaji[]> {
  const admin = yoneticiIstemcisi();
  const { data } = await admin
    .from("gorusme_mesajlari")
    .select("rol, icerik")
    .eq("gorusme_id", gorusmeId)
    .order("created_at");

  return ((data ?? []) as { rol: string; icerik: string }[])
    .filter((m) => m.rol === "user" || m.rol === "assistant")
    .map((m) => ({ rol: m.rol as "user" | "assistant", icerik: m.icerik }));
}
