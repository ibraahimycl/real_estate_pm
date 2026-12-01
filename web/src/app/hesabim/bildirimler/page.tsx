import Link from "next/link";
import type { Metadata } from "next";
import { Bell, Calendar, Check, CheckCheck, FileCheck2, ShieldAlert, Sparkles } from "lucide-react";
import { gerektirGiris } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import {
  musteriMesajiOkunduIsaretle,
  musteriTumMesajlariOku,
} from "@/modules/mesaj/actions";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { tarih, tarihSaat } from "@/lib/bicim";

export const metadata: Metadata = { title: "Bildirim Merkezi" };

export default async function BildirimMerkeziSayfasi() {
  const profil = await gerektirGiris();
  const supabase = await sunucuIstemcisi();

  const [{ data: randevular }, { data: sozlesmeler }, { data: mesajlar }] =
    await Promise.all([
      supabase
        .from("randevular")
        .select("id, tercih_gun, durum, created_at")
        .eq("profil_id", profil.id)
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("sozlesmeler")
        .select("id, durum, bitis_tarihi, updated_at")
        .or(
          `kiraci_profil_id.eq.${profil.id},ev_sahibi_profil_id.eq.${profil.id}`,
        )
        .order("updated_at", { ascending: false })
        .limit(6),
      supabase
        .from("mesajlar")
        .select("id, icerik, okundu, gonderim_zamani")
        .eq("profil_id", profil.id)
        .order("gonderim_zamani", { ascending: false })
        .limit(6),
    ]);

  const islemselBildirimler: {
    id: string;
    tur: "randevu" | "sozlesme" | "guvenlik";
    baslik: string;
    detay: string;
    zaman: string;
    href: string;
  }[] = [
    ...(randevular ?? []).map((r) => ({
      id: `r-${r.id}`,
      tur: "randevu" as const,
      baslik: `Randevu durumu: ${r.durum}`,
      detay: `Tercih edilen ziyaret günü: ${tarih(r.tercih_gun)}`,
      zaman: r.created_at,
      href: "/hesabim/randevularim",
    })),
    ...(sozlesmeler ?? []).map((s) => ({
      id: `s-${s.id}`,
      tur: "sozlesme" as const,
      baslik: `Kira sözleşmesi (${s.durum})`,
      detay: `Sözleşme bitiş tarihi: ${tarih(s.bitis_tarihi)}`,
      zaman: s.updated_at,
      href: "/hesabim/sozlesmelerim",
    })),
  ].sort((a, b) => new Date(b.zaman).getTime() - new Date(a.zaman).getTime());

  return (
    <>
      <SayfaBasligi
        baslik="Bildirim Merkezi"
        aciklama="İşlemsel/güvenlik bildirimleri ile isteğe bağlı portföy eşleşme bildirimleri ayrı kanallarda listelenir."
      />

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        <section className="rounded-2xl border border-cizgi-koyu bg-white overflow-hidden">
          <div className="border-b border-cizgi px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="size-4.5 text-marka-600" />
              <h2 className="font-display text-[15.5px] font-bold text-metin">
                İşlemsel &amp; Güvenlik Bildirimleri
              </h2>
            </div>
            <span className="rounded-full bg-marka-50 px-2.5 py-0.5 text-[11px] font-semibold text-marka-600">
              Pazarlama izninden bağımsız
            </span>
          </div>

          {islemselBildirimler.length === 0 ? (
            <p className="p-5 text-[13px] text-metin-silik">
              Henüz randevu veya sözleşme bildirimi bulunmuyor.
            </p>
          ) : (
            <ul className="divide-y divide-cizgi">
              {islemselBildirimler.map((b) => (
                <li key={b.id} className="px-5 py-3.5 hover:bg-yuzey-alt/60">
                  <Link href={b.href} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-marka-50 text-marka-600">
                      {b.tur === "randevu" ? (
                        <Calendar className="size-4" />
                      ) : (
                        <FileCheck2 className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-semibold text-metin">
                        {b.baslik}
                      </p>
                      <p className="text-[12.5px] text-metin-ikincil">{b.detay}</p>
                      <p className="rakam mt-1 text-[11px] text-metin-silik">
                        {tarihSaat(b.zaman)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-cizgi-koyu bg-white overflow-hidden">
          <div className="border-b border-cizgi px-5 py-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4.5 text-marka-600" />
              <h2 className="font-display text-[15.5px] font-bold text-metin">
                Portföy Eşleşme Bildirimleri
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {(mesajlar ?? []).some((m) => !m.okundu) && (
                <form action={musteriTumMesajlariOku}>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg border border-cizgi bg-white px-2.5 py-1 text-[12px] font-medium text-metin-ikincil hover:border-metin hover:text-metin transition-colors cursor-pointer"
                  >
                    <CheckCheck className="size-3.5" />
                    Tümünü okundu işaretle
                  </button>
                </form>
              )}
              <Link
                href="/hesabim/gizlilik"
                className="text-[12px] font-semibold text-marka-600 hover:underline"
              >
                İzinleri yönet →
              </Link>
            </div>
          </div>

          {!mesajlar?.length ? (
            <div className="p-5 text-[13px] text-metin-silik flex items-center gap-2">
              <Bell className="size-4 shrink-0" />
              <span>Kayıtlı arama taleplerinizle eşleşen yeni portföy bildirimi yok.</span>
            </div>
          ) : (
            <ul className="divide-y divide-cizgi">
              {mesajlar.map((m) => (
                <li key={m.id} className="px-5 py-3.5">
                  <p className="text-[13px] text-metin leading-relaxed line-clamp-3">
                    {m.icerik}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="rakam text-[11px] text-metin-silik">
                      {tarihSaat(m.gonderim_zamani)} · {m.okundu ? "Okundu" : "Yeni"}
                    </p>
                    {!m.okundu && (
                      <form action={musteriMesajiOkunduIsaretle}>
                        <input type="hidden" name="id" value={m.id} />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 rounded-lg border border-cizgi bg-white px-2 py-0.5 text-[11.5px] font-medium text-metin-ikincil hover:border-metin hover:text-metin transition-colors cursor-pointer"
                        >
                          <Check className="size-3" />
                          Okundu işaretle
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
