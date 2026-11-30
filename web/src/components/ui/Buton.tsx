import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Gorunum = "birincil" | "ikincil" | "sessiz" | "tehlike" | "vurgu" | "ters" | "koyu";
type Boyut = "sm" | "md" | "lg";

const gorunumler: Record<Gorunum, string> = {
  // Zillow primary CTA blue (#0041D9 -> hover #0033AB)
  birincil:
    "bg-marka-600 text-white hover:bg-marka-700 active:scale-[0.99] disabled:bg-pasif-zemin disabled:text-pasif-metin",
  // Airbnb crisp dark CTA (#222222 -> hover #000000)
  koyu:
    "bg-metin text-white hover:bg-black active:scale-[0.99] disabled:bg-pasif-zemin disabled:text-pasif-metin",
  // Airbnb/Zillow clean white outlined button
  ikincil:
    "bg-white text-metin border border-cizgi-koyu hover:border-metin hover:bg-yuzey-alt disabled:text-metin-silik",
  // Subtle ghost action
  sessiz: "text-metin hover:bg-yuzey-alt",
  // Destructive action
  tehlike:
    "bg-hata-500 text-white hover:bg-hata-600 disabled:bg-pasif-zemin disabled:text-pasif-metin",
  // Airbnb Rausch highlight button
  vurgu:
    "bg-vurgu-500 text-white hover:bg-vurgu-600 active:scale-[0.99]",
  // Inverse button on dark photography / banners
  ters:
    "bg-white/15 backdrop-blur-xs text-white border border-white/50 hover:bg-white/25 [--color-odak:white]",
};

const boyutlar: Record<Boyut, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-[13px] gap-1.5 rounded-lg",
  md: "min-h-11 px-5 py-2.5 text-[14px] gap-2 rounded-lg",
  lg: "min-h-12 px-6 py-3 text-[15px] gap-2 rounded-xl",
};

function sinif(gorunum: Gorunum, boyut: Boyut, ek?: string) {
  return [
    "inline-flex items-center justify-center font-semibold tracking-[-0.01em]",
    "transition-all duration-150 disabled:cursor-not-allowed text-center cursor-pointer",
    gorunumler[gorunum],
    boyutlar[boyut],
    ek ?? "",
  ].join(" ");
}

export function Buton({
  gorunum = "birincil",
  boyut = "md",
  className,
  ...props
}: ComponentProps<"button"> & { gorunum?: Gorunum; boyut?: Boyut }) {
  return <button className={sinif(gorunum, boyut, className)} {...props} />;
}

export function BagButon({
  gorunum = "birincil",
  boyut = "md",
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & {
  gorunum?: Gorunum;
  boyut?: Boyut;
  children: ReactNode;
}) {
  return (
    <Link className={sinif(gorunum, boyut, className)} {...props}>
      {children}
    </Link>
  );
}
