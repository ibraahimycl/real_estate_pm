import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { IslemMaliyetAraclari } from "@/components/finans/IslemMaliyetAraclari";

export const metadata: Metadata = {
  title: "Emlak Finansal Araçlar & Vergi Hesaplayıcı",
};

export default function FinansalAraclarSayfasi() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-marka-600 hover:underline mb-2"
          >
            <ArrowLeft className="size-3.5" />
            Ana sayfaya dön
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

      <IslemMaliyetAraclari />
    </div>
  );
}
