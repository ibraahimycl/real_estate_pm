"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { girisYap } from "@/modules/auth/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { Alan, Girdi } from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";

const DEMO_DANISMAN = {
  eposta: "emlakci@baskentemlak.com",
  parola: "Emlak2026!",
} as const;

export function GirisFormu({ devam }: { devam?: string }) {
  const [durum, eylem] = useActionState(girisYap, BOS_SONUC);
  const [eposta, setEposta] = useState("");
  const [parola, setParola] = useState("");
  const [parolaGorunur, setParolaGorunur] = useState(false);

  function demoDoldur() {
    setEposta(DEMO_DANISMAN.eposta);
    setParola(DEMO_DANISMAN.parola);
  }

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
          value={eposta}
          onChange={(e) => setEposta(e.target.value)}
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
            value={parola}
            onChange={(e) => setParola(e.target.value)}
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

      {/* Hızlı Demo Hesabı Doldurma */}
      <div className="rounded-xl border border-cizgi bg-yuzey-alt px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <KeyRound className="size-4 shrink-0 text-marka-600" />
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-metin truncate">
                Hızlı Demo Girişi · Danışman
              </p>
              <p className="text-[11.5px] text-metin-silik truncate">
                {DEMO_DANISMAN.eposta}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={demoDoldur}
            className="shrink-0 rounded-full border border-cizgi-koyu bg-white px-3 py-1 text-[12px] font-semibold text-marka-600 hover:border-marka-500 transition-colors cursor-pointer"
          >
            Bilgileri Doldur
          </button>
        </div>
      </div>
    </form>
  );
}
