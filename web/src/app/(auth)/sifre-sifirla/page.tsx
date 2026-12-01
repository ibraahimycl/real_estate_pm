import type { Metadata } from "next";
import { SifreSifirlaFormu } from "./SifreSifirlaFormu";

export const metadata: Metadata = { title: "Yeni Parola Belirle" };

export default function SifreSifirlaSayfasi() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[22px] font-extrabold text-metin">
          Yeni Parola Belirle
        </h1>
        <p className="mt-1 text-sm text-metin-ikincil">
          Hesabınız için güçlü ve benzersiz bir yeni parola oluşturun. Güncelleme sonrasında diğer cihazlardaki oturumlar otomatik kapatılır.
        </p>
      </div>
      <SifreSifirlaFormu />
    </div>
  );
}
