import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { gerektirGiris, emlakciMi } from "@/lib/auth";
import { MusteriIlanFormu } from "./MusteriIlanFormu";

export const metadata: Metadata = { title: "Yeni İlan Oluştur" };

export default async function YeniMusteriIlaniSayfasi() {
  const profil = await gerektirGiris("/hesabim/ilanlarim/yeni");

  // Buradaki form ilanı "onay bekliyor" durumunda açar; onayı danışman verir.
  // Emlakçı bu formu kullanırsa kendi ilanını kendisi onaylamak zorunda kalır,
  // o yüzden doğrudan yayına alan panel formuna gönderiyoruz. Kayıtlı
  // bağlantılardan (alt bilgi, vitrin kartı) gelenler için de güvenlik ağı.
  if (emlakciMi(profil)) redirect("/panel/emlaklar/yeni");

  return (
    <>
      <h1 className="text-xl font-semibold text-metin">Yeni İlan Oluştur</h1>
      <p className="mt-1 mb-5 text-sm text-metin-ikincil">
        Satmak veya kiralamak istediğiniz mülkün bilgilerini doldurup emlakçı
        onayına gönderin.
      </p>
      <MusteriIlanFormu />
    </>
  );
}
