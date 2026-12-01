"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BellOff, CheckCircle2, FileText, Lock, ShieldCheck } from "lucide-react";
import {
  kvkkBasvurusuGonder,
  ticariIletiTercihiDegistir,
  type IzinKaydi,
  type KvkkBasvuruKaydi,
} from "@/modules/gizlilik/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";
import { kimlikMaskele, tarihSaat } from "@/lib/bicim";

const TUR_ETIKET: Record<IzinKaydi["tur"], string> = {
  aydinlatma_teyidi: "KVKK Aydınlatma Teyidi (Bilgilendirme)",
  sozlesme_kabulu: "Üyelik Sözleşmesi Kabulü",
  ticari_ileti_izni: "Ticari Elektronik İleti İzni (İsteğe Bağlı)",
};

const BASVURU_TUR: Record<KvkkBasvuruKaydi["tur"], string> = {
  erisim: "Kişisel Verilere Erişim Talebi (m.11/a-b)",
  duzeltme: "Eksik / Yanlış Veri Düzeltme Talebi (m.11/d)",
  silme_anonimlestirme: "Hesap Silme / Anonimleştirme Talebi (m.11/e)",
};

export function GizlilikMerkezi({
  ticariIletiAktif,
  izinGecmisi,
  basvurular,
  tckn,
  sozlesmeSayisi,
}: {
  ticariIletiAktif: boolean;
  izinGecmisi: IzinKaydi[];
  basvurular: KvkkBasvuruKaydi[];
  tckn: string | null;
  sozlesmeSayisi: number;
}) {
  const [izinDurum, izinEylem] = useActionState(
    ticariIletiTercihiDegistir,
    BOS_SONUC,
  );
  const [basvuruDurum, basvuruEylem] = useActionState(
    kvkkBasvurusuGonder,
    BOS_SONUC,
  );

  return (
    <div className="space-y-6">
      {/* 1. İletişim Tercihi (İsteğe Bağlı Pazarlama vs. Zorunlu Güvenlik) */}
      <section className="rounded-2xl border border-cizgi-koyu bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4.5 text-marka-600" />
              <h2 className="font-display text-[16px] font-bold text-metin">
                Ticari Elektronik İleti İzni (İsteğe Bağlı · İYS Uyumlu)
              </h2>
            </div>
            <p className="mt-1.5 text-[13px] text-metin-ikincil leading-relaxed">
              Kampanya ve bülten iletilerini istediğiniz an açıp kapatabilirsiniz.{" "}
              <strong>Şifre sıfırlama, hesap güvenliği, randevu ve sözleşme bildirimleri</strong>{" "}
              işlemsel bildirim olup bu tercihten bağımsızdır.
            </p>
          </div>

          <form action={izinEylem}>
            <input type="hidden" name="izni" value={ticariIletiAktif ? "0" : "1"} />
            <GonderButonu gorunum={ticariIletiAktif ? "ikincil" : "birincil"}>
              {ticariIletiAktif ? (
                <span className="inline-flex items-center gap-1.5">
                  <BellOff className="size-4" />
                  İzni Geri Çek
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4" />
                  Ticari İleti İzni Ver
                </span>
              )}
            </GonderButonu>
          </form>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-[12px]">
          <span
            className={`rounded-full px-2.5 py-0.5 font-semibold ${
              ticariIletiAktif
                ? "bg-basari-100 text-basari-600"
                : "bg-yuzey-alt text-metin-silik"
            }`}
          >
            Mevcut durum: {ticariIletiAktif ? "Onaylı" : "İzin verilmedi / Geri çekildi"}
          </span>
          <span className="text-metin-silik">
            Kayıtlı TCKN (maskeli): <strong className="rakam text-metin">{kimlikMaskele(tckn)}</strong>
          </span>
        </div>

        {izinDurum.mesaj && (
          <div className="mt-3">
            <Uyari tur={izinDurum.basarili ? "basari" : "hata"}>{izinDurum.mesaj}</Uyari>
          </div>
        )}
      </section>

      {/* 2. Versiyonlu Onay, Aydınlatma Teyidi ve İzin Geçmişi */}
      <section className="rounded-2xl border border-cizgi-koyu bg-white overflow-hidden">
        <div className="border-b border-cizgi px-5 py-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[16px] font-bold text-metin">
              Versiyonlu Aydınlatma &amp; Onay Geçmişi
            </h2>
            <p className="text-[12.5px] text-metin-silik">
              KVKK 2026/347 uyarınca aydınlatma teyitleri, sözleşme kabulleri ve açık rıza kayıtları ayrı olay tipleri olarak tutulur.
            </p>
          </div>
          <Link
            href="/hukuki/kvkk-aydinlatma"
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-marka-600 hover:underline"
          >
            <FileText className="size-3.5" />
            Tüm Hukuki Metinler →
          </Link>
        </div>

        {izinGecmisi.length === 0 ? (
          <p className="p-5 text-[13px] text-metin-silik">
            Bu hesap yeni KVKK onay günlüğünden önce oluşturulmuş; yukarıdan tercih değişikliği yaptığınızda zaman damgalı kayıtlar burada listelenir.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] border-collapse">
              <thead>
                <tr className="bg-yuzey-alt text-left text-[11.5px] uppercase tracking-[0.04em] text-metin-silik border-b border-cizgi">
                  <th className="px-5 py-2.5 font-semibold">Olay Türü</th>
                  <th className="px-4 py-2.5 font-semibold">Belge &amp; Sürüm</th>
                  <th className="px-4 py-2.5 font-semibold">Durum</th>
                  <th className="px-5 py-2.5 font-semibold text-right">Tarih / Saat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cizgi">
                {izinGecmisi.map((k, idx) => (
                  <tr key={`${k.zaman}-${idx}`}>
                    <td className="px-5 py-3 font-semibold text-metin">
                      {TUR_ETIKET[k.tur]}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/hukuki/${k.belge}`}
                        className="font-medium text-marka-600 hover:underline"
                      >
                        {k.belge}
                      </Link>{" "}
                      <span className="rakam text-xs text-metin-silik">({k.surum})</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                          k.durum === "geri_cekildi"
                            ? "bg-uyari-100 text-uyari-600"
                            : "bg-basari-100 text-basari-600"
                        }`}
                      >
                        {k.durum.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right rakam text-metin-ikincil whitespace-nowrap">
                      {tarihSaat(k.zaman)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 3. KVKK Madde 11 Veri Sahibi Başvurusu */}
      <section className="rounded-2xl border border-cizgi-koyu bg-white p-5">
        <div className="flex items-center gap-2 mb-2">
          <Lock className="size-4.5 text-marka-600" />
          <h2 className="font-display text-[16px] font-bold text-metin">
            KVKK Madde 11 Veri Sahibi Başvurusu
          </h2>
        </div>
        <p className="text-[13px] text-metin-silik mb-4">
          Kişisel verilerinize erişim, düzeltme veya hesap silme/anonimleştirme talebi iletebilirsiniz.
          {sozlesmeSayisi > 0 && (
            <>
              {" "}
              <strong className="text-metin">
                Hesabınızda {sozlesmeSayisi} kayıtlı kira sözleşmesi
              </strong>{" "}
              bulunduğundan, yasal saklama süresi devam eden sözleşme ve mali işlem kayıtları mevzuat gereği korunur.
            </>
          )}
        </p>

        <form action={basvuruEylem} className="space-y-3.5 max-w-xl">
          {basvuruDurum.mesaj && (
            <Uyari tur={basvuruDurum.basarili ? "basari" : "hata"}>
              {basvuruDurum.mesaj}
            </Uyari>
          )}

          <div>
            <label htmlFor="kvkk-tur" className="block text-[12.5px] font-semibold text-metin mb-1">
              Başvuru Türü
            </label>
            <select
              id="kvkk-tur"
              name="tur"
              className="min-h-11 w-full rounded-xl border border-cizgi-koyu bg-white px-3.5 py-2 text-[13.5px] font-medium text-metin cursor-pointer"
            >
              <option value="erisim">Kişisel Verilere Erişim Talebi (KVKK m.11/a-b)</option>
              <option value="duzeltme">Yanlış / Eksik Veri Düzeltme Talebi (KVKK m.11/d)</option>
              <option value="silme_anonimlestirme">Hesap Silme / Anonimleştirme Talebi (KVKK m.11/e)</option>
            </select>
          </div>

          <div>
            <label htmlFor="kvkk-aciklama" className="block text-[12.5px] font-semibold text-metin mb-1">
              Talep Açıklaması
            </label>
            <textarea
              id="kvkk-aciklama"
              name="aciklama"
              rows={3}
              required
              minLength={10}
              maxLength={600}
              placeholder="Hangi kişisel verinizle ilgili işlem talep ettiğinizi kısaca yazınız…"
              className="w-full rounded-xl border border-cizgi-koyu bg-white px-3.5 py-2.5 text-[13.5px] text-metin"
            />
          </div>

          <GonderButonu bekleyenMetin="Başvuru kaydediliyor…">
            KVKK Başvurusu Gönder
          </GonderButonu>
        </form>

        {basvurular.length > 0 && (
          <div className="mt-5 border-t border-cizgi pt-4">
            <p className="text-[12px] font-bold uppercase tracking-[0.04em] text-metin-silik mb-2.5">
              Gönderdiğiniz Başvurular ({basvurular.length})
            </p>
            <ul className="space-y-2">
              {basvurular.map((b) => (
                <li
                  key={b.id}
                  className="rounded-xl border border-cizgi bg-yuzey-alt/70 p-3 text-[13px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-metin">
                      <span className="rakam text-marka-600">{b.id}</span> ·{" "}
                      {BASVURU_TUR[b.tur]}
                    </span>
                    <span className="rounded-full bg-marka-50 px-2.5 py-0.5 text-[11px] font-semibold text-marka-600">
                      Alındı · {tarihSaat(b.zaman)}
                    </span>
                  </div>
                  <p className="mt-1 text-metin-ikincil">{b.aciklama}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
