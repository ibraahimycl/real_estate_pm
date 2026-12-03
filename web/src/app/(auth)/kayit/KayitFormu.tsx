"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { kayitOl } from "@/modules/auth/actions";
import { kayitSemasi } from "@/modules/auth/schema";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { Alan, Girdi } from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";
import { parolaDegerlendir } from "@/lib/dogrulama";

type MetinAlani =
  | "ad"
  | "soyad"
  | "eposta"
  | "cep_telefon"
  | "parola"
  | "parolaTekrar";

const BASLANGIC_DEGERLER: Record<MetinAlani, string> = {
  ad: "",
  soyad: "",
  eposta: "",
  cep_telefon: "",
  parola: "",
  parolaTekrar: "",
};

function tekAlanDogrula(
  alan: MetinAlani,
  deger: string,
  parolaDegeri: string,
): string | undefined {
  if (alan === "parolaTekrar") {
    if (!deger) return "Parola tekrarı zorunludur.";
    return deger === parolaDegeri ? undefined : "Parolalar eşleşmiyor.";
  }

  const sonuc = kayitSemasi.shape[alan].safeParse(deger);
  return sonuc.success ? undefined : sonuc.error.issues[0]?.message;
}

export function KayitFormu() {
  const [durum, eylem] = useActionState(kayitOl, BOS_SONUC);
  const h = durum.alanHatalari;

  const [degerler, setDegerler] = useState(BASLANGIC_DEGERLER);
  const [dokunuldu, setDokunuldu] = useState<Partial<Record<MetinAlani, boolean>>>({});
  const [istemciHatalari, setIstemciHatalari] = useState<
    Partial<Record<MetinAlani, string | undefined>>
  >({});

  const [parolaGorunur, setParolaGorunur] = useState(false);
  const [parolaTekrarGorunur, setParolaTekrarGorunur] = useState(false);

  const hataGoster = (alan: MetinAlani) =>
    alan in istemciHatalari ? istemciHatalari[alan] : h?.[alan];

  const alaniGuncelle = (alan: MetinAlani, yeniDeger: string) => {
    const sonraki = { ...degerler, [alan]: yeniDeger };
    setDegerler(sonraki);

    const zatenHataVar = Boolean(hataGoster(alan));

    if (alan === "ad" || alan === "soyad") {
      // Rakam/özel karakter gibi geçersiz karakterleri yazarken anında yakala; uzunluk için blur bekle
      const temiz = yeniDeger.trim();
      const gecersizKarakter = temiz.length > 0 && !/^[\p{L}\s'.-]+$/u.test(temiz);
      if (dokunuldu[alan] || zatenHataVar || gecersizKarakter) {
        setIstemciHatalari((prev) => ({
          ...prev,
          [alan]: tekAlanDogrula(alan, yeniDeger, sonraki.parola),
        }));
      }
      return;
    }

    if (alan === "parolaTekrar") {
      // Yazarken yanlış karaktere basıldığı anda uyar; doğru gidiyorsa tam eşleşmeyi blur'da kontrol et
      const eslesmeBozuldu =
        sonraki.parola.length > 0 &&
        yeniDeger.length > 0 &&
        !sonraki.parola.startsWith(yeniDeger);
      if (
        dokunuldu.parolaTekrar ||
        zatenHataVar ||
        eslesmeBozuldu ||
        yeniDeger.length >= sonraki.parola.length
      ) {
        setIstemciHatalari((prev) => ({
          ...prev,
          parolaTekrar: tekAlanDogrula("parolaTekrar", yeniDeger, sonraki.parola),
        }));
      }
      return;
    }

    if (dokunuldu[alan] || zatenHataVar) {
      setIstemciHatalari((prev) => ({
        ...prev,
        [alan]: tekAlanDogrula(alan, yeniDeger, sonraki.parola),
      }));
    }

    if (alan === "parola" && (dokunuldu.parolaTekrar || sonraki.parolaTekrar.length > 0)) {
      setIstemciHatalari((prev) => ({
        ...prev,
        parolaTekrar: tekAlanDogrula("parolaTekrar", sonraki.parolaTekrar, yeniDeger),
      }));
    }
  };

  const alandanCik = (alan: MetinAlani) => {
    setDokunuldu((prev) => ({ ...prev, [alan]: true }));
    setIstemciHatalari((prev) => ({
      ...prev,
      [alan]: tekAlanDogrula(alan, degerler[alan], degerler.parola),
    }));
  };

  const guc = parolaDegerlendir(degerler.parola);
  const barRenk = [
    "bg-hata-500",
    "bg-hata-500",
    "bg-uyari-500",
    "bg-marka-500",
    "bg-basari-600",
  ][guc.skor];

  const adHatasi = hataGoster("ad");
  const soyadHatasi = hataGoster("soyad");
  const epostaHatasi = hataGoster("eposta");
  const telefonHatasi = hataGoster("cep_telefon");
  const parolaHatasi = hataGoster("parola");
  const parolaTekrarHatasi = hataGoster("parolaTekrar");

  return (
    <form action={eylem} className="space-y-4">
      {durum.mesaj && !h && <Uyari tur="hata">{durum.mesaj}</Uyari>}

      <div className="grid grid-cols-2 gap-3">
        <Alan etiket="Ad" htmlFor="ad" zorunlu hata={adHatasi}>
          <Girdi
            id="ad"
            name="ad"
            autoComplete="given-name"
            value={degerler.ad}
            onChange={(e) => alaniGuncelle("ad", e.target.value)}
            onBlur={() => alandanCik("ad")}
            hatali={Boolean(adHatasi)}
            required
          />
        </Alan>
        <Alan etiket="Soyad" htmlFor="soyad" zorunlu hata={soyadHatasi}>
          <Girdi
            id="soyad"
            name="soyad"
            autoComplete="family-name"
            value={degerler.soyad}
            onChange={(e) => alaniGuncelle("soyad", e.target.value)}
            onBlur={() => alandanCik("soyad")}
            hatali={Boolean(soyadHatasi)}
            required
          />
        </Alan>
      </div>

      <Alan
        etiket="E-posta"
        htmlFor="eposta"
        zorunlu
        hata={epostaHatasi}
        yardim="Emlakçı sizi daha önce kaydettiyse, aynı e-posta ile ilanlarınız hesabınıza bağlanır."
      >
        <Girdi
          id="eposta"
          name="eposta"
          type="email"
          autoComplete="email"
          placeholder="ornek@eposta.com"
          value={degerler.eposta}
          onChange={(e) => alaniGuncelle("eposta", e.target.value)}
          onBlur={() => alandanCik("eposta")}
          hatali={Boolean(epostaHatasi)}
          required
        />
      </Alan>

      <Alan
        etiket="Cep Telefonu"
        htmlFor="cep_telefon"
        zorunlu
        hata={telefonHatasi}
        yardim="Örn: 0532 123 45 67 veya +90 532 123 45 67 (otomatik normalize edilir)."
      >
        <Girdi
          id="cep_telefon"
          name="cep_telefon"
          type="tel"
          inputMode="tel"
          placeholder="0532 123 45 67"
          value={degerler.cep_telefon}
          onChange={(e) => alaniGuncelle("cep_telefon", e.target.value)}
          onBlur={() => alandanCik("cep_telefon")}
          hatali={Boolean(telefonHatasi)}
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
            value={degerler.parola}
            onChange={(e) => alaniGuncelle("parola", e.target.value)}
            onBlur={() => alandanCik("parola")}
            hatali={Boolean(parolaHatasi)}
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
        {degerler.parola.length > 0 && (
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
        {parolaHatasi && (
          <p role="alert" className="mt-1 text-xs text-hata-600">
            {parolaHatasi}
          </p>
        )}
      </div>

      <Alan etiket="Parola (Tekrar)" htmlFor="parolaTekrar" zorunlu hata={parolaTekrarHatasi}>
        <div className="relative">
          <Girdi
            id="parolaTekrar"
            name="parolaTekrar"
            type={parolaTekrarGorunur ? "text" : "password"}
            autoComplete="new-password"
            placeholder="••••••••"
            className="pr-10"
            value={degerler.parolaTekrar}
            onChange={(e) => alaniGuncelle("parolaTekrar", e.target.value)}
            onBlur={() => alandanCik("parolaTekrar")}
            hatali={Boolean(parolaTekrarHatasi)}
            required
          />
          <button
            type="button"
            onClick={() => {
              const yeni = !parolaTekrarGorunur;
              setParolaTekrarGorunur(yeni);
              setParolaGorunur(yeni);
            }}
            aria-label={parolaTekrarGorunur ? "Parolaları gizle" : "Parolaları göster"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-metin-silik hover:text-metin cursor-pointer"
          >
            {parolaTekrarGorunur ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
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
