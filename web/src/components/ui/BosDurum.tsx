import type { ReactNode } from "react";
import { Home } from "lucide-react";

export function BosDurum({
  baslik,
  aciklama,
  eylem,
}: {
  baslik: string;
  aciklama?: string;
  eylem?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-lg px-6 py-12 text-center sm:px-8 sm:py-16">
      <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-yuzey-alt text-metin">
        <Home className="size-5 stroke-[1.75]" aria-hidden />
      </div>
      <p className="font-display text-[18px] font-bold tracking-[-0.01em] text-metin">
        {baslik}
      </p>
      {aciklama && (
        <p className="mt-1.5 text-[14px] text-metin-silik max-w-md mx-auto leading-relaxed">
          {aciklama}
        </p>
      )}
      {eylem && <div className="mt-6 flex justify-center">{eylem}</div>}
    </div>
  );
}
