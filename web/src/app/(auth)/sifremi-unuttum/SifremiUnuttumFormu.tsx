"use client";

import Link from "next/link";
import { useActionState } from "react";
import { sifreSifirlamaIstegi } from "@/modules/auth/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { Alan, Girdi } from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";

export function SifremiUnuttumFormu() {
  const [durum, eylem] = useActionState(sifreSifirlamaIstegi, BOS_SONUC);

  return (
    <form action={eylem} className="space-y-4">
      {durum.mesaj && (
        <Uyari tur={durum.basarili ? "basari" : "hata"}>{durum.mesaj}</Uyari>
      )}

      <Alan
        etiket="Kayıtlı E-posta Adresi"
        htmlFor="eposta"
        zorunlu
        hata={durum.alanHatalari?.eposta}
        yardim="Güvenlik gereği, hesabın sistemde bulunup bulunmadığı dışarıya bildirilmez (OWASP koruması)."
      >
        <Girdi
          id="eposta"
          name="eposta"
          type="email"
          autoComplete="email"
          placeholder="ornek@eposta.com"
          hatali={Boolean(durum.alanHatalari?.eposta)}
          required
        />
      </Alan>

      <GonderButonu className="w-full" bekleyenMetin="Bağlantı hazırlanıyor…">
        Sıfırlama Bağlantısı Gönder
      </GonderButonu>

      <p className="text-center text-sm text-metin-ikincil">
        <Link href="/giris" className="font-semibold text-marka-600 hover:underline">
          ← Giriş ekranına dön
        </Link>
      </p>
    </form>
  );
}
