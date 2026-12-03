import "server-only";

import { yoneticiIstemcisi } from "@/lib/supabase/admin";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import type { Ofis } from "@/types/database";

/**
 * Sistem tek bir emlak işletmesi için tasarlanmıştır; bu nedenle
 * ofis tablosunda tek kayıt tutulur ve ilk kayıt okunur.
 *
 * Yönetici istemcisi kullanılır: ofis bilgileri herkese açık (RLS: using(true))
 * olmasına karşın anon rolünde GRANT eksik olabileceğinden ziyaretçilerin
 * logo ve footer'da güncel işletme adını görmesini sağlar. Servis anahtarı
 * yoksa okuma mevcut oturumun GRANT ve RLS izinleriyle sınırlıdır.
 */
// İşletme bilgisi nadiren değişir ama AI akışında her mesajda okunur.
// Kısa ömürlü bellek önbelleği, mesaj başına bir veri tabanı turunu
// ortadan kaldırır. Süre kısa tutuldu: İş Yeri Tanımı güncellenince
// değişiklik en geç bir dakika içinde her yerde görünür.
const ONBELLEK_SURESI_MS = 60_000;
let onbellek: { kayit: Ofis | null; zaman: number } | null = null;

export async function isyeriGetir(): Promise<Ofis | null> {
  if (onbellek && Date.now() - onbellek.zaman < ONBELLEK_SURESI_MS) {
    return onbellek.kayit;
  }

  const supabase = yoneticiIstemcisi();
  const { data } = await supabase
    .from("ofis")
    .select("*")
    .order("created_at")
    .limit(1)
    .maybeSingle();

  const kayit = (data as Ofis | null) ?? null;
  onbellek = { kayit, zaman: Date.now() };
  return kayit;
}

/** İş yeri bilgisi güncellendiğinde önbelleği boşaltır. */
export function isyeriOnbelleginiTemizle(): void {
  onbellek = null;
}
