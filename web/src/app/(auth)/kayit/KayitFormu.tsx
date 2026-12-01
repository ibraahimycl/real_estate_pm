"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { kayitOl } from "@/modules/auth/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { Alan, Girdi } from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";
import { parolaDegerlendir } from "@/lib/dogrulama";

export function KayitFormu() {
  const [durum, eylem] = useActionState(kayitOl, BOS_SONUC);
  const h = durum.alanHatalari;

  const [parola, setParola] = useState("");
  const [parolaGorunur, setParolaGorunur] = useState(false);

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
      {durum.mesaj && !h && <Uyari tur="hata">{durum.mesaj}</Uyari>}

      <div className="grid grid-cols-2 gap-3">
        <Alan etiket="Ad" htmlFor="ad" zorunlu hata={h?.ad}>
          <Girdi id="ad" name="ad" autoComplete="given-name" hatali={Boolean(h?.ad)} required />
        </Alan>
        <Alan etiket="Soyad" htmlFor="soyad" zorunlu hata={h?.soyad}>
          <Girdi id="soyad" name="soyad" autoComplete="family-name" hatali={Boolean(h?.soyad)} required />
        </Alan>
      </div>

      <Alan
        etiket="E-posta"
        htmlFor="eposta"
        zorunlu
        hata={h?.eposta}
        yardim="Emlakçı sizi daha önce kaydettiyse, aynı e-posta ile ilanlarınız hesabınıza bağlanır."
      >
        <Girdi
          id="eposta"
          name="eposta"
          type="email"
          autoComplete="email"
          placeholder="ornek@eposta.com"
          hatali={Boolean(h?.eposta)}
          required
        />
      </Alan>

      <Alan
        etiket="Cep Telefonu"
        htmlFor="cep_telefon"
        zorunlu
        hata={h?.cep_telefon}
        yardim="Örn: 0532 123 45 67 veya +90 532 123 45 67 (otomatik normalize edilir)."
      >
        <Girdi
          id="cep_telefon"
          name="cep_telefon"
          type="tel"
          inputMode="tel"
          placeholder="0532 123 45 67"
          hatali={Boolean(h?.cep_telefon)}
          required
        />
      </Alan>

      <div>
        <label htmlFor="parola" className="mb-1 block text-sm font-medium text-metin">
          Parola <span className="text-vurgu-600">*</span>
        </label>
        <div className="relative">
          <Girdi
            id="parola"
            name="parola"
            type={parolaGorunur ? "text" : "password"}
            autoComplete="new-password"
            placeholder="En az 8 karakter, harf ve rakam"
            className="pr-10"
            value={parola}
            onChange={(e) => setParola(e.target.value)}
            hatali={Boolean(h?.parola)}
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
              {guc.uyarilar[0] ? ` · ${guc.uyarilar[0]}` : ""}
            </p>
          </div>
        )}
        {h?.parola && (
          <p role="alert" className="mt-1 text-xs text-hata-600">
            {h.parola}
          </p>
        )}
      </div>

      <Alan etiket="Parola (Tekrar)" htmlFor="parolaTekrar" zorunlu hata={h?.parolaTekrar}>
        <Girdi
          id="parolaTekrar"
          name="parolaTekrar"
          type={parolaGorunur ? "text" : "password"}
          autoComplete="new-password"
          placeholder="••••••••"
          hatali={Boolean(h?.parolaTekrar)}
          required
        />
      </Alan>

      {/* KVKK 2026/347 İlke Kararı Uyumlu 3 Bağımsız Beyan */}
      <div className="space-y-2.5 rounded-xl border border-cizgi bg-yuzey-alt/70 p-3.5 text-[12.5px]">
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            name="kvkk_aydinlatma_okundu"
            required
            className="mt-0.5 size-4 rounded border-cizgi-koyu accent-marka-600"
          />
          <span className="text-metin-ikincil leading-snug">
            <Link
              href="/hukuki/kvkk-aydinlatma"
              target="_blank"
              className="font-semibold text-marka-600 underline"
            >
              KVKK Aydınlatma Metni
            </Link>
            &apos;ni okudum ve bilgi edindim.{" "}
            <span className="text-[11px] text-metin-silik">(Bilgilendirme teyidi · rıza değildir)</span>
          </span>
        </label>
        {h?.kvkk_aydinlatma_okundu && (
          <p role="alert" className="text-xs text-hata-600">
            {h.kvkk_aydinlatma_okundu}
          </p>
        )}

        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            name="uyelik_sozlesmesi_kabul"
            required
            className="mt-0.5 size-4 rounded border-cizgi-koyu accent-marka-600"
          />
          <span className="text-metin-ikincil leading-snug">
            <Link
              href="/hukuki/uyelik-sozlesmesi"
              target="_blank"
              className="font-semibold text-marka-600 underline"
            >
              Üyelik Sözleşmesi
            </Link>{" "}
            ve{" "}
            <Link
              href="/hukuki/kullanim-kosullari"
              target="_blank"
              className="font-semibold text-marka-600 underline"
            >
              Kullanım Koşulları
            </Link>
            &apos;nı kabul ediyorum.
          </span>
        </label>
        {h?.uyelik_sozlesmesi_kabul && (
          <p role="alert" className="text-xs text-hata-600">
            {h.uyelik_sozlesmesi_kabul}
          </p>
        )}

        <label className="flex items-start gap-2.5 border-t border-cizgi pt-2.5 cursor-pointer">
          <input
            type="checkbox"
            name="ticari_ileti_izni"
            className="mt-0.5 size-4 rounded border-cizgi-koyu accent-marka-600"
          />
          <span className="text-metin-ikincil leading-snug">
            Kampanya ve fırsatlar hakkında{" "}
            <Link
              href="/hukuki/ticari-ileti"
              target="_blank"
              className="font-semibold text-marka-600 underline"
            >
              ticari elektronik ileti
            </Link>{" "}
            almak istiyorum. <strong className="text-metin">(İsteğe bağlı)</strong>
          </span>
        </label>
      </div>

      <GonderButonu className="w-full" bekleyenMetin="Hesap oluşturuluyor…">
        Hesap Oluştur
      </GonderButonu>
    </form>
  );
}
