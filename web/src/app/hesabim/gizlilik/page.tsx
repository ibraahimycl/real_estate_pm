import type { Metadata } from "next";
import { gerektirGiris } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { GizlilikMerkezi } from "./GizlilikMerkezi";
import type { IzinKaydi, KvkkBasvuruKaydi } from "@/modules/gizlilik/actions";

export const metadata: Metadata = { title: "Gizlilik Merkezi & KVKK" };

export default async function GizlilikMerkeziSayfasi() {
  const profil = await gerektirGiris();
  const supabase = await sunucuIstemcisi();

  const [
    {
      data: { user },
    },
    { count: sozlesmeSayisi },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("sozlesmeler")
      .select("id", { count: "exact", head: true })
      .or(
        `kiraci_profil_id.eq.${profil.id},ev_sahibi_profil_id.eq.${profil.id}`,
      ),
  ]);

  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
  const ticariIletiAktif = Boolean(meta.ticari_ileti_izni);
  const izinGecmisi = Array.isArray(meta.izin_gecmisi)
    ? (meta.izin_gecmisi as IzinKaydi[])
    : [];
  const basvurular = Array.isArray(meta.kvkk_basvurulari)
    ? (meta.kvkk_basvurulari as KvkkBasvuruKaydi[])
    : [];

  return (
    <>
      <SayfaBasligi
        baslik="Gizlilik Merkezi & KVKK Tercihleri"
        aciklama="6698 sayılı KVKK ve 2026/347 İlke Kararı kapsamında aydınlatma teyitlerinizi, iletişim izinlerinizi ve veri sahibi başvurularınızı yönetin."
      />
      <GizlilikMerkezi
        ticariIletiAktif={ticariIletiAktif}
        izinGecmisi={izinGecmisi}
        basvurular={basvurular}
        tckn={profil.tckn}
        sozlesmeSayisi={sozlesmeSayisi ?? 0}
      />
    </>
  );
}
