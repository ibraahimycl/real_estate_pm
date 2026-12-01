import type { Metadata } from "next";
import { smtpHazirMi } from "@/lib/posta";
import { postaKutusuListele } from "@/modules/posta/queries";
import { SayfaBasligi } from "@/components/panel/SayfaBasligi";
import { Uyari } from "@/components/ui/Uyari";
import { PostaKutusuListesi } from "./PostaKutusuListesi";

export const metadata: Metadata = { title: "Posta Kutusu" };

export default async function PostaKutusuSayfasi() {
  const [{ mesajlar, tabloEksik }, smtpAktif] = await Promise.all([
    postaKutusuListele(),
    Promise.resolve(smtpHazirMi()),
  ]);

  return (
    <>
      <SayfaBasligi
        baslik="Gelen Mesajlar"
        aciklama="Ziyaretçi ve müşterilerden gelen iletişim mesajlarını inceleyin, okundu durumunu yönetin ve doğrudan e-posta ile yanıtlayın."
      />

      {tabloEksik && (
        <div className="mb-5">
          <Uyari tur="hata" baslik="Veritabanı tablosu henüz oluşturulmamış">
            <code>db/migrations/003_posta_kutusu.sql</code> dosyasını Supabase
            SQL Editor üzerinde çalıştırarak <code>posta_mesajlari</code> ve{" "}
            <code>posta_yanitlari</code> tablolarını oluşturun.
          </Uyari>
        </div>
      )}

      {!smtpAktif && (
        <div className="mb-5">
          <Uyari tur="uyari" baslik="SMTP ayarları eksik">
            Gelen mesajlar veritabanına kaydedilmeye devam eder; ancak e-posta
            gönderimi ve yanıtlama için <code>web/.env.local</code> dosyasına{" "}
            <code>SMTP_HOST</code>, <code>SMTP_PORT</code>,{" "}
            <code>SMTP_USER</code> ve <code>SMTP_PASS</code> değişkenlerini
            ekleyin.
          </Uyari>
        </div>
      )}

      <PostaKutusuListesi mesajlar={mesajlar} />
    </>
  );
}
