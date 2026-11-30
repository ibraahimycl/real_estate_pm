"use client";

import { BagButon, Buton } from "@/components/ui/Buton";

export default function SayfaHatasi({ retry }: { retry: () => void }) {
  return (
    <section className="mx-auto flex min-h-[60dvh] w-full max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="font-display text-[24px] font-bold text-metin">
        Sayfa yüklenemedi
      </h1>
      <p role="alert" className="mt-2 text-[14px] text-metin-silik">
        Beklenmedik bir sorun oluştu. Yeniden deneyebilir veya ana sayfaya dönebilirsiniz.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Buton type="button" onClick={retry}>
          Tekrar dene
        </Buton>
        <BagButon href="/" gorunum="ikincil">
          Ana sayfaya dön
        </BagButon>
      </div>
    </section>
  );
}
