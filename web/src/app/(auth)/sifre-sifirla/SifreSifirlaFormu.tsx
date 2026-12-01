"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { yeniParolaKaydet } from "@/modules/auth/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { Alan, Girdi } from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";
import { parolaDegerlendir } from "@/lib/dogrulama";

export function SifreSifirlaFormu() {
  const [durum, eylem] = useActionState(yeniParolaKaydet, BOS_SONUC);
  const [parola, setParola] = useState("");
  const [gorunur, setGorunur] = useState(false);

  const guc = parolaDegerlendir(parola);
  const barRenk = [
    "bg-hata-500",
    "bg-hata-500",
    "bg-uyari-500",
    "bg-marka-500",
    "bg-basari-600",
  ][guc.skor];

  return (
    <form action={eylem} className="space-y-4">
      {durum.mesaj && (
        <Uyari tur={durum.basarili ? "basari" : "hata"}>{durum.mesaj}</Uyari>
      )}

      <div>
        <label htmlFor="parola" className="mb-1 block text-sm font-medium text-metin">
          Yeni Parola <span className="text-vurgu-600">*</span>
        </label>
        <div className="relative">
          <Girdi
            id="parola"
            name="parola"
            type={gorunur ? "text" : "password"}
            autoComplete="new-password"
            placeholder="En az 8 karakter, harf ve rakam"
            className="pr-10"
            value={parola}
            onChange={(e) => setParola(e.target.value)}
            hatali={Boolean(durum.alanHatalari?.parola)}
            required
          />
          <button
            type="button"
            onClick={() => setGorunur((v) => !v)}
            aria-label={gorunur ? "Parolayı gizle" : "Parolayı göster"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-metin-silik hover:text-metin cursor-pointer"
          >
            {gorunur ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {parola.length > 0 && (
          <div className="mt-2">
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className={`h-1.5 flex-1 rounded-full ${
                    idx < guc.skor ? barRenk : "bg-yuzey-alt"
                  }`}
                />
              ))}
            </div>
            <p className="mt-1 text-[11.5px] text-metin-silik">
              Parola gücü: <strong className="text-metin">{guc.etiket}</strong>
            </p>
          </div>
        )}
        {durum.alanHatalari?.parola && (
          <p role="alert" className="mt-1 text-xs text-hata-600">
            {durum.alanHatalari.parola}
          </p>
        )}
      </div>

      <Alan
        etiket="Yeni Parola (Tekrar)"
        htmlFor="parolaTekrar"
        zorunlu
        hata={durum.alanHatalari?.parolaTekrar}
      >
        <Girdi
          id="parolaTekrar"
          name="parolaTekrar"
          type={gorunur ? "text" : "password"}
          autoComplete="new-password"
          placeholder="••••••••"
          hatali={Boolean(durum.alanHatalari?.parolaTekrar)}
          required
        />
      </Alan>

      <GonderButonu className="w-full" bekleyenMetin="Güncelleniyor…">
        Yeni Parolayı Kaydet
      </GonderButonu>

      <p className="text-center text-sm text-metin-ikincil">
        <Link href="/giris" className="font-semibold text-marka-600 hover:underline">
          Giriş sayfasına git
        </Link>
      </p>
    </form>
  );
}
