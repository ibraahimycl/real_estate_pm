"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { gerektirGiris } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { metin } from "@/modules/ortak/sonuc";
import {
  ilanBildirimiOkunmamisMi,
  okunanIlanCerezAdi,
  okunanIlanlariGetir,
} from "./bildirim";

const BIR_YIL_SN = 60 * 60 * 24 * 365;

export async function ilanBildirimiOkunduIsaretle(form: FormData): Promise<void> {
  const profil = await gerektirGiris("/hesabim/ilanlarim");
  const ilanId = metin(form, "ilan_id");
  const guncelleme = metin(form, "guncelleme");
  if (!ilanId || !guncelleme) return;

  const mevcut = await okunanIlanlariGetir(profil.id);
  const yeni = { ...mevcut, [ilanId]: guncelleme };

  const store = await cookies();
  store.set(okunanIlanCerezAdi(profil.id), JSON.stringify(yeni), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: BIR_YIL_SN,
  });

  revalidatePath("/hesabim/ilanlarim");
  revalidatePath("/hesabim", "layout");
}

export async function tumIlanBildirimleriniOku(): Promise<void> {
  const profil = await gerektirGiris("/hesabim/ilanlarim");
  const supabase = await sunucuIstemcisi();

  const { data } = await supabase
    .from("emlaklar")
    .select("id, durum, danisman_id, updated_at")
    .eq("sahip_profil_id", profil.id);

  const mevcut = await okunanIlanlariGetir(profil.id);
  const yeni = { ...mevcut };

  for (const ilan of data ?? []) {
    if (ilanBildirimiOkunmamisMi(ilan, yeni)) {
      yeni[ilan.id] = ilan.updated_at;
    }
  }

  const store = await cookies();
  store.set(okunanIlanCerezAdi(profil.id), JSON.stringify(yeni), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: BIR_YIL_SN,
  });

  revalidatePath("/hesabim/ilanlarim");
  revalidatePath("/hesabim", "layout");
}
