import { cloneElement, isValidElement, type ComponentProps, type ReactNode } from "react";

const temelAlan =
  "min-h-11 rounded-lg border bg-white px-3.5 py-2.5 text-[14px] text-metin " +
  "placeholder:text-metin-silik transition-all duration-150 " +
  "disabled:bg-pasif-zemin disabled:text-pasif-metin";

function genislik(className: string) {
  return /\bw-/.test(className) ? "" : "w-full";
}

const normal = "border-[#b0b0b0] hover:border-metin focus:border-metin focus:ring-1 focus:ring-metin focus:outline-none";
const hataliSinif = "border-hata-500 bg-hata-100/60 focus:border-hata-600 focus:ring-1 focus:ring-hata-500 focus:outline-none";

/**
 * Form alanı sarmalayıcısı: Airbnb/Zillow yüksek kontrastlı net etiket + alan + hata metni.
 */
export function Alan({
  etiket,
  htmlFor,
  zorunlu,
  yardim,
  hata,
  children,
}: {
  etiket: string;
  htmlFor?: string;
  zorunlu?: boolean;
  yardim?: string;
  hata?: string;
  children: ReactNode;
}) {
  const aciklamaId = htmlFor && (hata || yardim) ? `${htmlFor}-aciklama` : undefined;
  const kontrol =
    isValidElement<{
      id?: string;
      "aria-describedby"?: string;
      "aria-invalid"?: boolean;
    }>(children) &&
    htmlFor &&
    children.props.id === htmlFor &&
    aciklamaId
      ? cloneElement(children, {
          "aria-describedby": [children.props["aria-describedby"], aciklamaId]
            .filter(Boolean)
            .join(" "),
          ...(hata ? { "aria-invalid": true } : {}),
        })
      : children;

  return (
    <div className="min-w-0 space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-[13px] font-semibold text-metin"
      >
        {etiket}
        {zorunlu && (
          <span className="text-hata-500 ml-0.5" aria-hidden>
            *
          </span>
        )}
      </label>
      {kontrol}
      {hata ? (
        <p id={aciklamaId} className="text-[12px] font-medium text-hata-600" role="alert">
          {hata}
        </p>
      ) : yardim ? (
        <p id={aciklamaId} className="text-[12px] text-metin-silik">
          {yardim}
        </p>
      ) : null}
    </div>
  );
}

export function Girdi({
  hatali,
  className = "",
  ...props
}: ComponentProps<"input"> & { hatali?: boolean }) {
  return (
    <input
      className={`${temelAlan} ${genislik(className)} ${hatali ? hataliSinif : normal} ${className}`}
      aria-invalid={hatali || undefined}
      {...props}
    />
  );
}

export function MetinAlani({
  hatali,
  className = "",
  ...props
}: ComponentProps<"textarea"> & { hatali?: boolean }) {
  return (
    <textarea
      className={`${temelAlan} ${genislik(className)} ${hatali ? hataliSinif : normal} ${className}`}
      aria-invalid={hatali || undefined}
      {...props}
    />
  );
}

export function Secim({
  hatali,
  className = "",
  children,
  ...props
}: ComponentProps<"select"> & { hatali?: boolean }) {
  return (
    <select
      className={`${temelAlan} ${genislik(className)} ${hatali ? hataliSinif : normal} cursor-pointer ${className}`}
      aria-invalid={hatali || undefined}
      {...props}
    >
      {children}
    </select>
  );
}

export function OnayKutusu({
  etiket,
  className = "",
  ...props
}: ComponentProps<"input"> & { etiket: string }) {
  return (
    <label
      className={`flex min-h-8 items-center gap-2.5 text-[14px] text-metin cursor-pointer select-none ${className}`}
    >
      <input
        type="checkbox"
        className="h-4.5 w-4.5 rounded border-[#b0b0b0] accent-metin cursor-pointer"
        {...props}
      />
      <span>{etiket}</span>
    </label>
  );
}
