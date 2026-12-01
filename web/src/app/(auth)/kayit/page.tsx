import Link from "next/link";
import type { Metadata } from "next";
import { KayitFormu } from "./KayitFormu";

export const metadata: Metadata = { title: "Kayıt Ol" };

export default function KayitSayfasi() {
  return (
    <>
      <h1 className="font-display text-[24px] font-extrabold tracking-[-0.02em] text-metin">
        Hesap oluşturun
      </h1>
      <p className="mt-1.5 mb-6 text-[14px] text-metin-silik">
        İlanları kaydedin, randevu oluşturun ve aradığınız kriterlere uygun mülk eklendiğinde ilk siz haberdar olun.
      </p>

      <KayitFormu />

      <div className="mt-6 border-t border-cizgi pt-5 text-center text-[14px] text-metin-ikincil">
        Zaten hesabınız var mı?{" "}
        <Link href="/giris" className="font-semibold text-marka-600 hover:underline">
          Giriş yapın
        </Link>
      </div>
    </>
  );
}
