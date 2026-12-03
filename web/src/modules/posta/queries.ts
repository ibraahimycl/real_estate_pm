import { sunucuIstemcisi } from "@/lib/supabase/server";
import type { Emlak, PostaMesaji, PostaYaniti } from "@/types/database";

export type PostaMesajiDetayli = PostaMesaji & {
  emlak: Pick<Emlak, "id" | "ilan_no" | "baslik"> | null;
  yanitlar: PostaYaniti[];
};

export async function postaKutusuListele(): Promise<{
  mesajlar: PostaMesajiDetayli[];
  tabloEksik: boolean;
}> {
  const supabase = await sunucuIstemcisi();

  const { data: mesajData, error } = await supabase
    .from("posta_mesajlari")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return { mesajlar: [], tabloEksik: true };
  }

  const hamMesajlar = (mesajData ?? []) as PostaMesaji[];
  if (hamMesajlar.length === 0) {
    return { mesajlar: [], tabloEksik: false };
  }

  const mesajIds = hamMesajlar.map((m) => m.id);
  const emlakIds = [...new Set(hamMesajlar.map((m) => m.emlak_id).filter(Boolean))] as string[];

  const [{ data: yanitData }, { data: emlakData }] = await Promise.all([
    supabase
      .from("posta_yanitlari")
      .select("*")
      .in("mesaj_id", mesajIds)
      .order("created_at", { ascending: true }),
    emlakIds.length > 0
      ? supabase.from("emlaklar").select("id, ilan_no, baslik").in("id", emlakIds)
      : Promise.resolve({ data: [] }),
  ]);

  const yanitHarita = new Map<string, PostaYaniti[]>();
  for (const y of (yanitData ?? []) as PostaYaniti[]) {
    const liste = yanitHarita.get(y.mesaj_id) ?? [];
    liste.push(y);
    yanitHarita.set(y.mesaj_id, liste);
  }

  const emlakHarita = new Map(
    ((emlakData ?? []) as Pick<Emlak, "id" | "ilan_no" | "baslik">[]).map((e) => [
      e.id,
      e,
    ]),
  );

  return {
    tabloEksik: false,
    mesajlar: hamMesajlar.map((m) => ({
      ...m,
      emlak: m.emlak_id ? emlakHarita.get(m.emlak_id) ?? null : null,
      yanitlar: yanitHarita.get(m.id) ?? [],
    })),
  };
}
