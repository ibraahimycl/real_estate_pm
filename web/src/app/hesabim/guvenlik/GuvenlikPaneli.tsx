"use client";

import { useActionState, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MailCheck,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  digerOturumlariKapat,
  yeniParolaKaydet,
} from "@/modules/auth/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { tarayiciIstemcisi } from "@/lib/supabase/client";
import { parolaDegerlendir } from "@/lib/dogrulama";
import { Alan, Girdi } from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";

export function GuvenlikPaneli({
  eposta,
  epostaDogrulandi,
  sonGiris,
  rol,
  telefon,
}: {
  eposta: string;
  epostaDogrulandi: boolean;
  sonGiris: string | null;
  rol: string;
  telefon: string;
}) {
  const [parolaDurum, parolaEylem] = useActionState(yeniParolaKaydet, BOS_SONUC);
  const [oturumDurum, oturumEylem] = useActionState(
    digerOturumlariKapat,
    BOS_SONUC,
  );
  const [yeniParola, setYeniParola] = useState("");
  const [gorunur, setGorunur] = useState(false);

  // Supabase TOTP 2FA kurulum durumu
  const [mfaDurum, setMfaDurum] = useState<string | null>(null);
  const [mfaQr, setMfaQr] = useState<string | null>(null);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaKod, setMfaKod] = useState("");
  const [mfaAktif, setMfaAktif] = useState(false);

  const guc = parolaDegerlendir(yeniParola);
  const barRenk = [
    "bg-hata-500",
    "bg-hata-500",
    "bg-uyari-500",
    "bg-marka-500",
    "bg-basari-600",
  ][guc.skor];

  async function totpBaslat() {
    setMfaDurum(null);
    const supabase = tarayiciIstemcisi();
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Wemax Authenticator",
    });
    if (error || !data) {
      setMfaDurum(
        `TOTP 2FA başlatılamadı (Supabase projesinde MFA kapalı olabilir): ${error?.message ?? "Bilinmeyen hata"}`,
      );
      return;
    }
    setMfaFactorId(data.id);
    setMfaQr(data.totp.qr_code);
  }

  async function totpDogrula() {
    if (!mfaFactorId || mfaKod.trim().length !== 6) return;
    const supabase = tarayiciIstemcisi();
    const { data: ch, error: chErr } = await supabase.auth.mfa.challenge({
      factorId: mfaFactorId,
    });
    if (chErr || !ch) {
      setMfaDurum(chErr?.message ?? "Doğrulama başlatılamadı.");
      return;
    }
    const { error } = await supabase.auth.mfa.verify({
      factorId: mfaFactorId,
      challengeId: ch.id,
      code: mfaKod.trim(),
    });
    if (error) {
      setMfaDurum("Girilen 6 haneli kod geçersiz. Tekrar deneyin.");
      return;
    }
    setMfaAktif(true);
    setMfaQr(null);
    setMfaDurum("İki faktörlü doğrulama (TOTP 2FA) hesabınızda etkinleştirildi.");
  }

  return (
    <div className="space-y-6">
      {/* 1. Hesap Doğrulama Özeti */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-cizgi-koyu bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-[0.04em] text-metin-silik">
              E-posta Sahipliği
            </span>
            <MailCheck className="size-4 text-marka-600" />
          </div>
          <p className="mt-1.5 truncate text-[13.5px] font-semibold text-metin">
            {eposta}
          </p>
          <p className="mt-1 text-[12px] font-semibold">
            {epostaDogrulandi ? (
              <span className="text-basari-600">✓ Doğrulanmış e-posta</span>
            ) : (
              <span className="text-uyari-600">Doğrulama bağlantısı bekleniyor</span>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-cizgi-koyu bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-[0.04em] text-metin-silik">
              Telefon (SMS OTP)
            </span>
            <Smartphone className="size-4 text-metin-ikincil" />
          </div>
          <p className="rakam mt-1.5 text-[13.5px] font-semibold text-metin">
            {telefon}
          </p>
          <p className="mt-1 text-[11.5px] text-metin-silik">
            Biçimsel doğrulandı · Gerçek SMS sağlayıcısı bağlı değil (geliştirme modu)
          </p>
        </div>

        <div className="rounded-2xl border border-cizgi-koyu bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-[0.04em] text-metin-silik">
              Hesap Rolü &amp; Son Giriş
            </span>
            <ShieldCheck className="size-4 text-marka-600" />
          </div>
          <p className="mt-1.5 text-[13.5px] font-semibold text-metin capitalize">
            {rol}
          </p>
          <p className="rakam mt-1 text-[11.5px] text-metin-silik">
            {sonGiris ? new Date(sonGiris).toLocaleString("tr-TR") : "Aktif oturum"}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        {/* 2. Parola Değiştirme */}
        <section className="rounded-2xl border border-cizgi-koyu bg-white p-5">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="size-4.5 text-marka-600" />
            <h2 className="font-display text-[16px] font-bold text-metin">
              Parola Değiştir
            </h2>
          </div>

          <form action={parolaEylem} className="space-y-4">
            {parolaDurum.mesaj && (
              <Uyari tur={parolaDurum.basarili ? "basari" : "hata"}>
                {parolaDurum.mesaj}
              </Uyari>
            )}

            <div>
              <label htmlFor="yeni-parola" className="mb-1 block text-sm font-medium text-metin">
                Yeni Parola
              </label>
              <div className="relative">
                <Girdi
                  id="yeni-parola"
                  name="parola"
                  type={gorunur ? "text" : "password"}
                  autoComplete="new-password"
                  className="pr-10"
                  value={yeniParola}
                  onChange={(e) => setYeniParola(e.target.value)}
                  hatali={Boolean(parolaDurum.alanHatalari?.parola)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setGorunur((v) => !v)}
                  aria-label="Parolayı göster veya gizle"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-metin-silik hover:text-metin cursor-pointer"
                >
                  {gorunur ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {yeniParola.length > 0 && (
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
                    Güç: <strong className="text-metin">{guc.etiket}</strong>
                  </p>
                </div>
              )}
              {parolaDurum.alanHatalari?.parola && (
                <p role="alert" className="mt-1 text-xs text-hata-600">
                  {parolaDurum.alanHatalari.parola}
                </p>
              )}
            </div>

            <Alan
              etiket="Yeni Parola (Tekrar)"
              htmlFor="yeni-parola-tekrar"
              hata={parolaDurum.alanHatalari?.parolaTekrar}
            >
              <Girdi
                id="yeni-parola-tekrar"
                name="parolaTekrar"
                type={gorunur ? "text" : "password"}
                autoComplete="new-password"
                hatali={Boolean(parolaDurum.alanHatalari?.parolaTekrar)}
                required
              />
            </Alan>

            <GonderButonu bekleyenMetin="Güncelleniyor…">
              Parolayı Güncelle
            </GonderButonu>
          </form>
        </section>

        {/* 3. Oturum Yönetimi & 2FA */}
        <div className="space-y-5">
          <section className="rounded-2xl border border-cizgi-koyu bg-white p-5">
            <div className="flex items-center gap-2 mb-2">
              <LogOut className="size-4.5 text-marka-600" />
              <h2 className="font-display text-[16px] font-bold text-metin">
                Aktif Oturum Yönetimi
              </h2>
            </div>
            <p className="text-[13px] text-metin-silik">
              Paylaşımlı bir bilgisayarda oturumunuz açık kaldıysa mevcut cihaz hariç tüm oturumları tek tıkla sonlandırabilirsiniz.
            </p>
            <form action={oturumEylem} className="mt-4 space-y-3">
              {oturumDurum.mesaj && (
                <Uyari tur={oturumDurum.basarili ? "basari" : "hata"}>
                  {oturumDurum.mesaj}
                </Uyari>
              )}
              <GonderButonu gorunum="ikincil" bekleyenMetin="Oturumlar kapatılıyor…">
                Diğer Tüm Cihazlardan Çıkış Yap
              </GonderButonu>
            </form>
          </section>

          <section className="rounded-2xl border border-cizgi-koyu bg-white p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4.5 text-marka-600" />
                <h2 className="font-display text-[16px] font-bold text-metin">
                  İki Faktörlü Doğrulama (TOTP 2FA)
                </h2>
              </div>
              {mfaAktif && (
                <span className="inline-flex items-center gap-1 rounded-full bg-basari-100 px-2.5 py-0.5 text-[11px] font-bold text-basari-600">
                  <CheckCircle2 className="size-3.5" />
                  Etkin
                </span>
              )}
            </div>
            <p className="text-[13px] text-metin-silik">
              Özellikle emlak danışmanı ve yönetici hesaplarında Google Authenticator / 1Password ile TOTP doğrulama önerilir.
            </p>

            {mfaDurum && (
              <div className="mt-3">
                <Uyari tur={mfaAktif ? "basari" : "uyari"}>{mfaDurum}</Uyari>
              </div>
            )}

            {mfaQr ? (
              <div className="mt-4 space-y-3 rounded-xl border border-cizgi bg-yuzey-alt p-4">
                <p className="text-[12.5px] font-semibold text-metin">
                  1. Authenticator uygulamasıyla QR kodu tarayın:
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mfaQr}
                  alt="TOTP 2FA QR kodu"
                  className="size-40 rounded-lg border border-cizgi bg-white p-2"
                />
                <div className="flex items-center gap-2">
                  <Girdi
                    value={mfaKod}
                    onChange={(e) => setMfaKod(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="6 haneli kod"
                    inputMode="numeric"
                    className="w-40 rakam"
                  />
                  <button
                    type="button"
                    onClick={totpDogrula}
                    className="h-10 rounded-xl bg-marka-600 px-4 text-[13px] font-semibold text-white hover:bg-marka-700 cursor-pointer"
                  >
                    Doğrula
                  </button>
                </div>
              </div>
            ) : (
              !mfaAktif && (
                <button
                  type="button"
                  onClick={totpBaslat}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl border border-cizgi-koyu bg-yuzey-alt px-4 text-[13px] font-semibold text-metin hover:border-metin cursor-pointer"
                >
                  Authenticator (TOTP) Kurulumunu Başlat
                </button>
              )
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
