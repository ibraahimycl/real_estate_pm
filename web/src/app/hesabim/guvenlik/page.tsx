import type { Metadata } from "next";
import { gerektirGiris } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { GuvenlikPaneli } from "./GuvenlikPaneli";

export const metadata: Metadata = { title: "Hesap Güvenliği" };

export default async function HesapGuvenligiSayfasi() {
  const profil = await gerektirGiris();
  const supabase = await sunucuIstemcisi();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <SayfaBasligi
        baslik="Hesap Güvenliği & Oturumlar"
        aciklama="Parola güncelleme, diğer cihazlardaki oturumları sonlandırma ve TOTP iki faktörlü doğrulama ayarları."
      />
      <GuvenlikPaneli
        eposta={profil.eposta}
        epostaDogrulandi={Boolean(user?.email_confirmed_at)}
        sonGiris={user?.last_sign_in_at ?? null}
        rol={profil.rol}
        telefon={profil.cep_telefon}
      />
    </>
  );
}
