"use server";

import { revalidatePath } from "next/cache";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { yoneticiIstemcisi } from "@/lib/supabase/admin";
import { gerektirEmlakci, gerektirGiris } from "@/lib/auth";
import { metin } from "@/modules/ortak/sonuc";

export async function mesajOkunduIsaretle(form: FormData): Promise<void> {
  await gerektirEmlakci();
  const id = metin(form, "id");
  if (!id) return;

  const supabase = await sunucuIstemcisi();
  await supabase.from("mesajlar").update({ okundu: true }).eq("id", id);

  revalidatePath("/panel/mesajlar");
  revalidatePath("/panel", "layout");
}

export async function tumMesajlariOku(): Promise<void> {
  await gerektirEmlakci();
  const supabase = await sunucuIstemcisi();
  await supabase.from("mesajlar").update({ okundu: true }).eq("okundu", false);

  revalidatePath("/panel/mesajlar");
  revalidatePath("/panel", "layout");
}

export async function musteriMesajiOkunduIsaretle(form: FormData): Promise<void> {
  const profil = await gerektirGiris("/hesabim/mesajlarim");
  const id = metin(form, "id");
  if (!id) return;

  const admin = yoneticiIstemcisi();
  await admin
    .from("mesajlar")
    .update({ okundu: true })
    .eq("id", id)
    .eq("profil_id", profil.id);

  revalidatePath("/hesabim/mesajlarim");
  revalidatePath("/hesabim/bildirimler");
  revalidatePath("/hesabim", "layout");
}

export async function musteriTumMesajlariOku(): Promise<void> {
  const profil = await gerektirGiris("/hesabim/mesajlarim");

  const admin = yoneticiIstemcisi();
  await admin
    .from("mesajlar")
    .update({ okundu: true })
    .eq("profil_id", profil.id)
    .eq("okundu", false);

  revalidatePath("/hesabim/mesajlarim");
  revalidatePath("/hesabim/bildirimler");
  revalidatePath("/hesabim", "layout");
}
