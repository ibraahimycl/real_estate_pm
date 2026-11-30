import Link from "next/link";
import type { Metadata } from "next";
import { GirisFormu } from "./GirisFormu";

export const metadata: Metadata = { title: "Giriş Yap" };

export default async function GirisSayfasi({ searchParams }: PageProps<"/giris">) {
  const { devam } = await searchParams;

  return (
    <>
      <h1 className="font-display text-[24px] font-extrabold tracking-[-0.02em] text-metin">
        Tekrar hoş geldiniz
      </h1>
      <p className="mt-1.5 mb-6 text-[14px] text-metin-silik">
        Kaydettiğiniz ilanlara, randevularınıza ve mesajlarınıza erişmek için giriş yapın.
      </p>

      <GirisFormu devam={typeof devam === "string" ? devam : undefined} />

      <div className="mt-6 border-t border-cizgi pt-5 text-center text-[14px] text-metin-ikincil">
        Hesabınız yok mu?{" "}
        <Link href="/kayit" className="font-semibold text-marka-600 hover:underline">
          Kayıt olun
        </Link>
      </div>
    </>
  );
}
