import type { ReactNode } from "react";

type Tur = "bilgi" | "basari" | "uyari" | "hata";

const tonlar: Record<Tur, string> = {
  bilgi: "bg-bilgi-100/70 border-marka-300 text-marka-900",
  basari: "bg-basari-100 border-basari-600/30 text-basari-600",
  uyari: "bg-uyari-100 border-uyari-600/30 text-uyari-600",
  hata: "bg-hata-100 border-hata-500/40 text-hata-600",
};

export function Uyari({
  tur = "bilgi",
  baslik,
  children,
}: {
  tur?: Tur;
  baslik?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={`rounded-xl border px-4 py-3.5 text-[14px] leading-relaxed ${tonlar[tur]}`}
      role={tur === "hata" ? "alert" : "status"}
    >
      {baslik && <p className="font-semibold">{baslik}</p>}
      {children && <div className={baslik ? "mt-0.5" : ""}>{children}</div>}
    </div>
  );
}
