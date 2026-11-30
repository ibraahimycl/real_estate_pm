import type { Metadata } from "next";
import { SifremiUnuttumFormu } from "./SifremiUnuttumFormu";

export const metadata: Metadata = { title: "Şifremi Unuttum" };

export default function SifremiUnuttumSayfasi() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[22px] font-extrabold text-metin">
          Şifre Sıfırlama İsteği
        </h1>
        <p className="mt-1 text-sm text-metin-ikincil">
          E-posta adresinizi girin; kayıtlı hesabınız varsa tek kullanımlık ve süre sınırlı sıfırlama bağlantısı gönderelim.
        </p>
      </div>
      <SifremiUnuttumFormu />
    </div>
  );
}
