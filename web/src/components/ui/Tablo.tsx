import type { ReactNode } from "react";

export function TabloSarmal({ children }: { children: ReactNode }) {
  return (
    <div
      className="overflow-x-auto focus-visible:outline-offset-[-2px]"
      tabIndex={0}
      role="region"
      aria-label="Veri tablosu"
    >
      {children}
    </div>
  );
}

export function Tablo({ children }: { children: ReactNode }) {
  return <table className="w-full text-[14px] border-collapse">{children}</table>;
}

export function Th({
  children,
  sagaYasli,
}: {
  children: ReactNode;
  sagaYasli?: boolean;
}) {
  return (
    <th
      scope="col"
      className={`px-4 py-3 bg-yuzey-alt font-semibold text-[12px] uppercase tracking-[0.04em] text-metin-silik border-b border-cizgi whitespace-nowrap ${
        sagaYasli ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  sagaYasli,
  className = "",
}: {
  children: ReactNode;
  sagaYasli?: boolean;
  className?: string;
}) {
  return (
    <td
      className={`px-4 py-3.5 border-b border-cizgi align-middle ${
        sagaYasli ? "text-right" : ""
      } ${className}`}
    >
      {children}
    </td>
  );
}

export function Tr({ children }: { children: ReactNode }) {
  return (
    <tr className="hover:bg-yuzey-alt/70 focus-within:bg-yuzey-alt/70 transition-colors">
      {children}
    </tr>
  );
}
