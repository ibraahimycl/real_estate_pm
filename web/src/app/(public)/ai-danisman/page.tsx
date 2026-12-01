import type { Metadata } from "next";
import { Sparkles, Search, Bell, ShieldCheck } from "lucide-react";
import { aiKullanilabilir } from "@/lib/ai/openai";
import { isyeriGetir } from "@/modules/isyeri/queries";
import { SohbetPaneli } from "./SohbetPaneli";
import { Uyari } from "@/components/ui/Uyari";

export const metadata: Metadata = { title: "AI Emlak Danışmanı" };

export default async function AiDanismanSayfasi() {
  const aiAktif = aiKullanilabilir();
  const ofis = await isyeriGetir();
  const unvan = ofis?.unvan?.trim() || "Başkent Emlak";

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-marka-600">
          <Sparkles className="size-3.5" />
          Canlı Portföy Asistanı
        </p>
        <h1 className="mt-1 font-display text-[26px] sm:text-[32px] font-extrabold tracking-[-0.02em] text-metin">
          AI Emlak Danışmanı
        </h1>
        <p className="mt-1.5 max-w-2xl text-[14.5px] text-metin-ikincil leading-relaxed">
          Ofisi telefonla aradığınızda size yardımcı olan danışmanın dijital karşılığı.
          Aradığınız mülkü doğal dille anlatın; canlı portföyü tarasın, uygun ilan yoksa talebinizi kaydetsin.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
        <SohbetPaneli aiAktif={aiAktif} unvan={unvan} />

        <aside className="space-y-4">
          {!aiAktif && (
            <Uyari tur="uyari" baslik="Kural tabanlı mod">
              <code>OPENAI_API_KEY</code> tanımlı olmadığı için danışman kural
              tabanlı yedek motorla çalışıyor. Portföy sorgulama ve talep kaydetme
              işlevleri tam olarak çalışır.
            </Uyari>
          )}

          <div className="rounded-2xl border border-cizgi-koyu bg-white p-5">
            <h2 className="font-display text-[15px] font-bold text-metin">
              Danışman neler yapabilir?
            </h2>
            <ul className="mt-4 space-y-4 text-[13.5px] text-metin-ikincil">
              <li className="flex items-start gap-3">
                <Search className="mt-0.5 size-4.5 shrink-0 text-marka-600" />
                <span>
                  <strong className="text-metin">Canlı portföyü sorgular.</strong>{" "}
                  İlçe, bütçe, oda sayısı ve özelliklere göre gerçek ilanları listeler.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Bell className="mt-0.5 size-4.5 shrink-0 text-marka-600" />
                <span>
                  <strong className="text-metin">Otomatik eşleştirme başlatır.</strong>{" "}
                  Onayınızla talebinizi kaydeder; uygun ilan düştüğünde anında mesaj gönderir.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 size-4.5 shrink-0 text-marka-600" />
                <span>
                  <strong className="text-metin">İzniniz olmadan kayıt almaz.</strong>{" "}
                  İletişim bilgileriniz yalnızca açık onay verdiğinizde kaydedilir.
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
