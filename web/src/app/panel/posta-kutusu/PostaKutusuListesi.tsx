"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import {
  Check,
  MailOpen,
  Paperclip,
  RefreshCw,
  Reply,
  Send,
  Trash2,
} from "lucide-react";
import {
  postaMesajiSil,
  postaOkunduDegistir,
  postaYanitGonder,
} from "@/modules/posta/actions";
import type { PostaMesajiDetayli } from "@/modules/posta/queries";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { Kart, KartGovde } from "@/components/ui/Kart";
import { Rozet } from "@/components/ui/Rozet";
import { BosDurum } from "@/components/ui/BosDurum";
import { Alan, Girdi, MetinAlani } from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";
import { tarihSaat } from "@/lib/bicim";

function MesajKarti({ mesaj }: { mesaj: PostaMesajiDetayli }) {
  const [yanitAcik, setYanitAcik] = useState(false);
  const [durum, eylem] = useActionState(postaYanitGonder, BOS_SONUC);

  // Yanıt gönderildiyse form kapalı sayılır; efektle state güncellemek
  // gereksiz bir render turu başlatırdı.
  const formAcik = yanitAcik && !durum.basarili;

  const varsayilanKonu = mesaj.konu
    ? `Re: ${mesaj.konu}`
    : "Re: Emlak İletişim Mesajınız";

  return (
    <Kart className={!mesaj.okundu ? "border-marka-300" : ""}>
      <KartGovde className="space-y-3">
        {/* Üst satır: Gönderen + Tarih + Durum & Aksiyonlar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="font-semibold text-metin">{mesaj.ad_soyad}</span>
              <span className="text-metin-silik">&lt;{mesaj.eposta}&gt;</span>
              <span className="text-metin-silik">·</span>
              <span className="rakam text-xs text-metin-silik">
                {tarihSaat(mesaj.created_at)}
              </span>
            </div>
            {(mesaj.konu || mesaj.emlak) && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                {mesaj.konu && (
                  <span className="font-medium text-metin-ikincil">
                    Konu: {mesaj.konu}
                  </span>
                )}
                {mesaj.emlak && (
                  <Link
                    href={`/panel/emlaklar/${mesaj.emlak.id}`}
                    className="rounded-md bg-marka-50 px-2 py-0.5 font-medium text-marka-600 hover:underline"
                  >
                    İlan #{mesaj.emlak.ilan_no} · {mesaj.emlak.baslik}
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mesaj.yanitlandi ? (
              <Rozet ton="basari">Yanıtlandı</Rozet>
            ) : !mesaj.okundu ? (
              <Rozet ton="vurgu">Yeni</Rozet>
            ) : (
              <Rozet ton="notr">Okundu</Rozet>
            )}

            <form action={postaOkunduDegistir}>
              <input type="hidden" name="id" value={mesaj.id} />
              <input
                type="hidden"
                name="okundu"
                value={mesaj.okundu ? "false" : "true"}
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border border-cizgi bg-white px-2.5 py-1 text-xs font-medium text-metin-ikincil hover:border-metin hover:text-metin transition-colors cursor-pointer"
              >
                {mesaj.okundu ? (
                  <>
                    <MailOpen className="size-3.5" />
                    Okunmadı yap
                  </>
                ) : (
                  <>
                    <Check className="size-3.5" />
                    Okundu yap
                  </>
                )}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setYanitAcik((v) => !v)}
              aria-expanded={formAcik}
              className="inline-flex items-center gap-1 rounded-lg border border-cizgi bg-white px-2.5 py-1 text-xs font-medium text-metin hover:border-marka-600 hover:text-marka-600 transition-colors cursor-pointer"
            >
              <Reply className="size-3.5" />
              Yanıtla
            </button>

            <form action={postaMesajiSil}>
              <input type="hidden" name="id" value={mesaj.id} />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border border-hata-500/30 bg-hata-100/50 px-2.5 py-1 text-xs font-medium text-hata-600 hover:bg-hata-100 transition-colors cursor-pointer"
              >
                <Trash2 className="size-3.5" />
                Sil
              </button>
            </form>
          </div>
        </div>

        {/* Gelen mesaj içeriği */}
        <div className="whitespace-pre-line rounded-xl border border-cizgi bg-yuzey-alt/50 px-4 py-3 text-sm leading-relaxed text-metin">
          {mesaj.icerik}
        </div>

        {/* Yanıt başarı/hata bildirimi */}
        {durum.mesaj && (
          <Uyari tur={durum.basarili ? "basari" : "hata"}>{durum.mesaj}</Uyari>
        )}

        {/* Açılır Yanıt Formu (SMTP + Dosya Eki) */}
        {formAcik && (
          <form
            action={eylem}
            className="space-y-3 rounded-xl border border-marka-200 bg-marka-50/30 p-4"
          >
            <input type="hidden" name="mesaj_id" value={mesaj.id} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Alan etiket="Konu (Subject)" htmlFor={`konu-${mesaj.id}`} zorunlu>
                <Girdi
                  id={`konu-${mesaj.id}`}
                  name="konu"
                  defaultValue={varsayilanKonu}
                  required
                />
              </Alan>
              <Alan
                etiket="Dosya Eki (isteğe bağlı, maks. 5 MB)"
                htmlFor={`ek-${mesaj.id}`}
              >
                <label className="flex min-h-11 items-center gap-2 rounded-lg border border-dashed border-cizgi-koyu bg-white px-3 py-2 text-xs text-metin-ikincil cursor-pointer hover:border-marka-600">
                  <Paperclip className="size-4 shrink-0 text-metin-silik" />
                  <input
                    id={`ek-${mesaj.id}`}
                    name="ek_dosya"
                    type="file"
                    className="w-full text-xs file:mr-2 file:rounded-md file:border-0 file:bg-yuzey-alt file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-metin cursor-pointer"
                  />
                </label>
              </Alan>
            </div>
            <Alan etiket="Yanıtınız" htmlFor={`yanit-${mesaj.id}`} zorunlu>
              <MetinAlani
                id={`yanit-${mesaj.id}`}
                name="icerik"
                rows={3}
                placeholder={`${mesaj.ad_soyad} kişisine gönderilecek yanıt...`}
                required
              />
            </Alan>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setYanitAcik(false)}
                className="h-9 rounded-xl border border-cizgi bg-white px-4 text-xs font-semibold text-metin hover:bg-yuzey-alt cursor-pointer"
              >
                Vazgeç
              </button>
              <GonderButonu boyut="sm" bekleyenMetin="Gönderiliyor…">
                <Send className="size-3.5" />
                E-posta ile Yanıtla
              </GonderButonu>
            </div>
          </form>
        )}

        {/* Gönderilen Yanıt Geçmişi */}
        {mesaj.yanitlar.length > 0 && (
          <div className="space-y-2">
            {mesaj.yanitlar.map((y) => (
              <div
                key={y.id}
                className="rounded-xl border border-basari-500/30 bg-basari-100/30 px-4 py-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-basari-700">
                    Gönderilen Yanıt ({tarihSaat(y.created_at)})
                  </span>
                  {y.ek_dosya_adi && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-medium text-metin-ikincil">
                      <Paperclip className="size-3" />
                      {y.ek_dosya_adi}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs italic text-metin-ikincil">
                  Konu: {y.konu}
                </p>
                <p className="mt-1.5 whitespace-pre-line text-metin leading-relaxed">
                  {y.icerik}
                </p>
              </div>
            ))}
          </div>
        )}
      </KartGovde>
    </Kart>
  );
}

export function PostaKutusuListesi({
  mesajlar,
}: {
  mesajlar: PostaMesajiDetayli[];
}) {
  const router = useRouter();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => router.refresh()}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cizgi-koyu bg-white px-3.5 text-[13px] font-semibold text-metin hover:bg-yuzey-alt transition-colors cursor-pointer"
        >
          <RefreshCw className="size-3.5" />
          Yenile
        </button>
      </div>

      {mesajlar.length === 0 ? (
        <Kart>
          <BosDurum
            baslik="Gelen mesaj yok"
            aciklama="Ziyaretçiler veya müşteriler Görüş ve Öneri / SSS formundan mesaj gönderdiğinde burada listelenir."
          />
        </Kart>
      ) : (
        <ul className="space-y-3">
          {mesajlar.map((m) => (
            <li key={m.id}>
              <MesajKarti mesaj={m} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
