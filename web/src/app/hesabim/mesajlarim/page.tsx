import Link from "next/link";
import type { Metadata } from "next";
import { Check, CheckCheck } from "lucide-react";
import { gerektirGiris } from "@/lib/auth";
import { mesajlarim } from "@/modules/mesaj/queries";
import {
  musteriMesajiOkunduIsaretle,
  musteriTumMesajlariOku,
} from "@/modules/mesaj/actions";
import { isyeriGetir } from "@/modules/isyeri/queries";
import { Kart, KartGovde } from "@/components/ui/Kart";
import { BosDurum } from "@/components/ui/BosDurum";
import { BagButon, Buton } from "@/components/ui/Buton";
import { Rozet } from "@/components/ui/Rozet";
import { gorece, para } from "@/lib/bicim";

export const metadata: Metadata = { title: "Mesajlarım" };

export default async function MesajlarimSayfasi() {
  const profil = await gerektirGiris("/hesabim/mesajlarim");
  const [mesajlar, ofis] = await Promise.all([
    mesajlarim(profil.id),
    isyeriGetir(),
  ]);
  const unvan = ofis?.unvan?.trim() || "Emlak Ofisi";
  const okunmamisSayisi = mesajlar.filter((m) => !m.okundu).length;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-metin">Mesajlarım</h1>
          <p className="mt-1 text-sm text-metin-ikincil">
            Kriterlerinize uyan ilan girildiğinde gönderilen bildirimler.
          </p>
        </div>
        {okunmamisSayisi > 0 && (
          <form action={musteriTumMesajlariOku}>
            <Buton type="submit" gorunum="ikincil" boyut="sm">
              <CheckCheck className="size-4" />
              Tümünü okundu işaretle
            </Buton>
          </form>
        )}
      </div>

      {mesajlar.length === 0 ? (
        <Kart>
          <BosDurum
            baslik="Henüz mesajınız yok"
            aciklama="Bir talep oluşturup bildirim iznini açarsanız, kriterlerinize uyan ilan girildiğinde burada bildirim alırsınız."
            eylem={<BagButon href="/hesabim/taleplerim/yeni">Talep oluştur</BagButon>}
          />
        </Kart>
      ) : (
        <ul className="space-y-3">
          {mesajlar.map((m) => (
            <li key={m.id}>
              <Kart className={m.okundu ? "" : "border-marka-300"}>
                <KartGovde className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-marka-600 text-xs font-bold text-white">
                        BE
                      </span>
                      <div>
                        <p className="text-sm font-medium text-metin">
                          {unvan}
                        </p>
                        <p className="text-xs text-metin-silik">
                          {gorece(m.gonderim_zamani)}
                        </p>
                      </div>
                    </div>
                    {!m.okundu && (
                      <div className="flex items-center gap-2">
                        <Rozet ton="vurgu">Yeni</Rozet>
                        <form action={musteriMesajiOkunduIsaretle}>
                          <input type="hidden" name="id" value={m.id} />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 rounded-lg border border-cizgi bg-white px-2.5 py-1 text-xs font-medium text-metin-ikincil hover:border-metin hover:text-metin transition-colors cursor-pointer"
                          >
                            <Check className="size-3.5" />
                            Okundu işaretle
                          </button>
                        </form>
                      </div>
                    )}
                  </div>

                  <p className="whitespace-pre-line rounded-lg rounded-tl-sm bg-yuzey-alt px-4 py-3 text-sm leading-relaxed text-metin">
                    {m.icerik}
                  </p>

                  {m.emlak && (
                    <Link
                      href={`/ilan/${m.emlak_id}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-cizgi p-3 transition-colors hover:border-marka-300"
                    >
                      <span className="min-w-0">
                        <span className="line-clamp-1 block text-sm font-medium text-metin">
                          {m.emlak.baslik}
                        </span>
                        <span className="rakam text-xs text-metin-silik">
                          İlan #{m.emlak.ilan_no}
                        </span>
                      </span>
                      <span className="rakam shrink-0 font-semibold text-marka-700">
                        {para(m.emlak.fiyat)}
                      </span>
                    </Link>
                  )}
                </KartGovde>
              </Kart>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
