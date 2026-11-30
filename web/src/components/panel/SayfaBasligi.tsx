import type { ReactNode } from "react";

export function SayfaBasligi({
  baslik,
  aciklama,
  eylem,
}: {
  baslik: string;
  aciklama?: string;
  eylem?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-cizgi pb-5">
      <div>
        <h1 className="font-display text-[24px] sm:text-[28px] font-extrabold tracking-[-0.02em] text-metin">
          {baslik}
        </h1>
        {aciklama && (
          <p className="mt-1 max-w-2xl text-[14px] text-metin-silik">
            {aciklama}
          </p>
        )}
      </div>
      {eylem && (
        <div className="flex flex-wrap gap-2.5 yazdirma-gizle">{eylem}</div>
      )}
    </div>
  );
}
