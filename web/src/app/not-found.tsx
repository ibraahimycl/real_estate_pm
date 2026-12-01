import { BagButon } from "@/components/ui/Buton";

export default function Bulunamadi() {
  return (
    <section className="mx-auto flex min-h-[60dvh] w-full max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <p className="rakam font-display text-[48px] font-extrabold text-marka-600">
        404
      </p>
      <h1 className="mt-2 font-display text-[24px] font-bold text-metin">
        Aradığınız sayfa bulunamadı
      </h1>
      <p className="mt-2 text-[14px] text-metin-silik">
        Bağlantı güncelliğini yitirmiş veya ilan yayından kaldırılmış olabilir.
      </p>
      <BagButon href="/" className="mt-6">
        Tüm ilanlara dön
      </BagButon>
    </section>
  );
}
