import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Building2, ShieldCheck } from "lucide-react";
import { IslemMaliyetAraclari } from "@/components/finans/IslemMaliyetAraclari";

export const metadata: Metadata = {
  title: "Emlak Finansal Araçlar & Vergi Hesaplayıcı",
};

function tek(
  sp: Record<string, string | string[] | undefined>,
  ad: string,
): string | undefined {
  const v = sp[ad];
  const s = Array.isArray(v) ? v[0] : v;
  return s?.trim() || undefined;
}

function pozitifSayi(deger: string | undefined): number | undefined {
  if (!deger) return undefined;
  const n = Number(deger);
  return Number.isFinite(n) && n > 0 && n <= 1_000_000_000 ? Math.round(n) : undefined;
}

export default async function FinansalAraclarSayfasi({
  searchParams,
}: PageProps<"/araclar">) {
  const sp = await searchParams;
  const fiyat = pozitifSayi(tek(sp, "fiyat"));
  const kira = pozitifSayi(tek(sp, "kira"));
  const baslik = tek(sp, "baslik")?.slice(0, 140);
  const ilanId = tek(sp, "ilanId");
  const sekmeHam = tek(sp, "sekme");
  const baslangicSekme =
    sekmeHam === "maliyet" || sekmeHam === "senaryo" || sekmeHam === "vergi"
      ? sekmeHam
      : "vergi";

  const guvenliIlanId =
    ilanId && /^[0-9a-f-]{8,40}$/i.test(ilanId) ? ilanId : undefined;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={guvenliIlanId ? `/ilan/${guvenliIlanId}` : "/"}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-marka-600 hover:underline mb-2"
          >
            <ArrowLeft className="size-3.5" />
            {guvenliIlanId ? "İlan detayına dön" : "Ana sayfaya dön"}
          </Link>
          <h1 className="font-display text-[28px] sm:text-[32px] font-extrabold tracking-[-0.025em] text-metin">
            Emlak Finansal Karar Destek Araçları
          </h1>
          <p className="mt-1 text-[14.5px] text-metin-ikincil">
            Satış öncesi değer artış kazancı vergisi, tapu harcı, emlak hizmet bedeli, kira getirisi ve kredi senaryolarını tek ekranda analiz edin.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cizgi-koyu bg-white px-3.5 py-1.5 text-[12px] font-semibold text-metin-ikincil">
          <ShieldCheck className="size-4 text-marka-600" />
          2025–2026 GİB &amp; Ticaret Bakanlığı Referanslı
        </span>
      </div>

      {baslik && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#cfe0ff] bg-marka-50 px-4 py-3 text-[13px]">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="size-4 shrink-0 text-marka-600" />
            <span className="text-metin-ikincil">Seçili ilan verileri aktarıldı:</span>
            <strong className="truncate font-semibold text-metin">{baslik}</strong>
          </div>
          {guvenliIlanId && (
            <Link
              href={`/ilan/${guvenliIlanId}`}
              className="shrink-0 font-semibold text-marka-600 hover:underline"
            >
              İlanı incele →
            </Link>
          )}
        </div>
      )}

      <IslemMaliyetAraclari
        varsayilanFiyat={fiyat}
        varsayilanKira={kira}
        varsayilanBaslik={baslik}
        baslangicSekme={baslangicSekme}
      />
    </div>
  );
}
