import { cikisYap } from "@/modules/auth/actions";

export function CikisButonu({ className = "" }: { className?: string }) {
  return (
    <form action={cikisYap}>
      <button
        type="submit"
        className={`text-[13.5px] font-medium text-metin-silik hover:text-hata-600 transition-colors cursor-pointer ${className}`}
      >
        Çıkış yap
      </button>
    </form>
  );
}
