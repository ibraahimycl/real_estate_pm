import type { ReactNode } from "react";

export function KpiKarti({
  etiket,
  deger,
  fark,
  farkEtiketi,
  yukariIyi = true,
  dipnot,
}: {
  etiket: string;
  deger: string;
  fark?: number;
  farkEtiketi?: string;
  yukariIyi?: boolean;
  dipnot?: ReactNode;
}) {
  const farkVar = fark !== undefined && fark !== 0;
  const iyiMi = farkVar && (fark > 0) === yukariIyi;

  return (
    <div className="rounded-xl border border-cizgi-koyu bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <p className="text-[12.5px] font-medium text-metin-silik">{etiket}</p>
      <p className="rakam mt-2 font-display text-[26px] font-extrabold leading-none tracking-[-0.02em] text-metin">
        {deger}
      </p>

      {farkVar && (
        <p
          className={`mt-2.5 text-[12px] font-semibold ${
            iyiMi ? "text-basari-600" : "text-hata-600"
          }`}
        >
          {fark > 0 ? "▲" : "▼"} {Math.abs(fark)}
          {farkEtiketi && (
            <span className="font-normal text-metin-silik"> {farkEtiketi}</span>
          )}
        </p>
      )}

      {!farkVar && dipnot && (
        <p className="mt-2.5 text-[12px] text-metin-silik">{dipnot}</p>
      )}
    </div>
  );
}
