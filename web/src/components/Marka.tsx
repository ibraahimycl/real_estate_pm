import Link from "next/link";
import { EmlakIsareti } from "@/components/EmlakIsareti";

const VARSAYILAN_AD = "Wemax Emlak";

/**
 * Wemax Emlak marka logosu: özgün geometrik W-çatı amblemi + iki tonlu tipografi.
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
  const kisaAd =
    hamAd.replace(/\s+(Yönetim\s+)?(Ltd\.?\s*Şti\.?|A\.?Ş\.?)$/i, "").trim() ||
    hamAd;

  const kelimeler = kisaAd.split(/\s+/);
  const ilkKelime = kelimeler[0] ?? kisaAd;
  const kalanMetin = kelimeler.slice(1).join(" ");

  const olcu = {
    sm: { kutu: "size-7", yazi: "text-[15.5px]" },
    md: { kutu: "size-9", yazi: "text-[19px]" },
    lg: { kutu: "size-11", yazi: "text-[23px]" },
  }[boyut];

  return (
    <Link
      href={href}
      className="group inline-flex min-w-0 max-w-full items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marka-600 rounded-xl"
    >
      <span
        className={`${olcu.kutu} shrink-0 drop-shadow-[0_2px_6px_rgba(0,92,230,0.28)] transition-transform duration-150 group-hover:scale-[1.04]`}
        aria-hidden
      >
        <EmlakIsareti className="size-full" />
      </span>
      <span className="min-w-0 leading-none">
        <span
          className={`flex items-baseline gap-1 font-display tracking-[-0.035em] ${olcu.yazi}`}
        >
          <span className="font-extrabold text-[#0f172a] dark:text-white">{ilkKelime}</span>
          {kalanMetin && (
            <span className="font-bold text-marka-600">{kalanMetin}</span>
          )}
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
