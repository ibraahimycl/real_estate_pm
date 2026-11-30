"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { girisYap } from "@/modules/auth/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { Alan, Girdi } from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";

export function GirisFormu({ devam }: { devam?: string }) {
  const [durum, eylem] = useActionState(girisYap, BOS_SONUC);
  const [parolaGorunur, setParolaGorunur] = useState(false);

  return (
    <form action={eylem} className="space-y-4">
      {devam && <input type="hidden" name="devam" value={devam} />}

      {durum.mesaj && !durum.alanHatalari && (
        <Uyari tur="hata">{durum.mesaj}</Uyari>
      )}

      <Alan
        etiket="E-posta"
        htmlFor="eposta"
        zorunlu
        hata={durum.alanHatalari?.eposta}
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

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label htmlFor="parola" className="text-sm font-medium text-metin">
            Parola <span className="text-vurgu-600">*</span>
          </label>
          <Link
            href="/sifremi-unuttum"
            className="text-xs font-semibold text-marka-600 hover:underline"
          >
            Şifremi unuttum
          </Link>
        </div>
        <div className="relative">
          <Girdi
            id="parola"
            name="parola"
            type={parolaGorunur ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            className="pr-10"
            hatali={Boolean(durum.alanHatalari?.parola)}
            required
          />
          <button
            type="button"
            onClick={() => setParolaGorunur((v) => !v)}
            aria-label={parolaGorunur ? "Parolayı gizle" : "Parolayı göster"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-metin-silik hover:text-metin cursor-pointer"
          >
            {parolaGorunur ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {durum.alanHatalari?.parola && (
          <p role="alert" className="mt-1 text-xs text-hata-600">
            {durum.alanHatalari.parola}
          </p>
        )}
      </div>

      <GonderButonu className="w-full" bekleyenMetin="Giriş yapılıyor…">
        Giriş Yap
      </GonderButonu>
    </form>
  );
}
