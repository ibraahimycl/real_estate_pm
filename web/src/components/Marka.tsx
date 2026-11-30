import Link from "next/link";
import { EmlakIsareti } from "@/components/EmlakIsareti";

const VARSAYILAN_AD = "Başkent Emlak";

/**
 * Zillow-style crisp real estate brand wordmark.
 * Clean geometric house emblem in Zillow blue (#006AFF) + bold tight-tracked wordmark.
 */
export function Marka({
  boyut = "md",
  href = "/",
  unvan,
  altBaslikGoster = false,
}: {
  boyut?: "sm" | "md" | "lg";
  href?: string;
  unvan?: string | null;
  altBaslikGoster?: boolean;
}) {
  const hamAd = unvan?.trim() || VARSAYILAN_AD;
  // Uzun şirket unvanını (örn. "... Yönetim Ltd. Şti.") üst menüde temiz kısa marka adına indirge
  const kisaAd = hamAd.replace(/\s+(Yönetim\s+)?(Ltd\.?\s*Şti\.?|A\.?Ş\.?)$/i, "").trim() || hamAd;

  const olcu = {
    sm: { kutu: "size-7 rounded-lg", yazi: "text-[15px]" },
    md: { kutu: "size-8 rounded-lg", yazi: "text-[18px]" },
    lg: { kutu: "size-10 rounded-xl", yazi: "text-[22px]" },
  }[boyut];

  return (
    <Link
      href={href}
      className="group inline-flex min-w-0 max-w-full items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marka-600 rounded-lg"
    >
      <span
        className={`${olcu.kutu} grid place-items-center bg-marka-500 text-white shrink-0 transition-transform duration-150 group-hover:scale-[1.03]`}
        aria-hidden
      >
        <EmlakIsareti className="size-[60%]" />
      </span>
      <span className="min-w-0 leading-none">
        <span
          className={`block font-display font-extrabold tracking-[-0.03em] text-marka-600 ${olcu.yazi}`}
        >
          {kisaAd}
        </span>
        {altBaslikGoster && (
          <span className="mt-0.5 block text-[11px] font-medium text-metin-silik">
            Emlak Yönetim Platformu
          </span>
        )}
      </span>
    </Link>
  );
}
