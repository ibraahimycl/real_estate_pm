/**
 * GAYRİMENKUL DEĞER ARTIŞ KAZANCI VERGİSİ HESAPLAMA MOTORU
 *
 * Yasal Dayanak: 193 sayılı Gelir Vergisi Kanunu Mükerrer Madde 80 & 81
 * Birincil Referans: GİB Hazır Beyan Değer Artış Kazancı Hesaplayıcısı
 * (https://intvrg.gib.gov.tr/hazirbeyan/artisHesapla.html)
 *
 * Bu modül saf, bağımsız ve birim testlerle doğrulanabilir bir finansal hesaplama
 * motorudur; kesin vergi tahakkuku yerine geçmez, ön bilgilendirme sağlar.
 */

import {
  VERGI_TARIFELERI,
  YI_UFE_REFERANS,
  type VergiDilimi,
} from "./vergiTarifeleri.ts";

export type IktisapSekli =
  | "satin_alma"
  | "miras"
  | "bagis"
  | "kat_karsiligi"
  | "diger";

export type DegerArtisGirdisi = {
  iktisapTarihi: string; // YYYY-MM-DD
  satisTarihi: string; // YYYY-MM-DD
  iktisapSekli: IktisapSekli;
  iktisapBedeli: number; // TL (tam taşınmaz için)
  satisBedeli: number; // TL (tam taşınmaz için)
  indirilebilirGiderler?: number; // Tapu harcı, komisyon vb. satıcı giderleri (TL)
  mulkiyetPayiYuzde?: number; // 1..100 (varsayılan 100)
  digerVergiyeTabiGelir?: number; // Aynı yıl diğer ücret dışı matrah (TL)
  kullanilmisIstisna?: number; // Aynı yıl başka satıştan kullanılan istisna (TL)
  manuelAlisEndeksi?: number | null; // Eksik veya özel Yİ-ÜFE için açık manuel değer
  manuelSatisEndeksi?: number | null;
};

export type DilimKirilimi = {
  oran: number;
  dilimMatrahi: number;
  dilimVergisi: number;
};

export type DegerArtisSonucu = {
  durum:
    | "ivazsiz_muaf"
    | "bes_yil_muaf"
    | "istisna_alti"
    | "vergi_cikar"
    | "zarar_veya_sifir"
    | "eksik_veri"
    | "hatali_girdi";
  baslik: string;
  aciklama: string;
  uyarilar: string[];

  // Süre analizi
  eldeTutmaGun: number;
  besYilTamamlanmaTarihi: string;
  besYilDolduMu: boolean;
  besYilIlerlemeYuzde: number;
  kalanGun: number;

  // Endeksleme detayları
  vergiYili: number;
  tebligAdi: string | null;
  alisEndeksAyi: string;
  satisEndeksAyi: string;
  alisEndeksi: number | null;
  satisEndeksi: number | null;
  endeksArtisOrani: number | null; // 0.10 = %10
  endekslemeUygulandi: boolean;

  // Parasal kalemler (pay oranına göre)
  payOrani: number;
  payliAlisBedeli: number;
  payliSatisBedeli: number;
  endekslenmisMaliyet: number;
  indirilebilirGider: number;
  safiDegerArtisi: number;
  uygulananIstisna: number;
  vergiMatrahi: number;
  tahminiGelirVergisi: number;
  efektifVergiOrani: number;
  tahminiNetSatisGeliri: number;
  dilimKirilimi: DilimKirilimi[];
};

function tarihAyristir(iso: string): { yil: number; ay: number; gun: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const yil = Number(m[1]);
  const ay = Number(m[2]);
  const gun = Number(m[3]);
  const d = new Date(Date.UTC(yil, ay - 1, gun));
  if (
    d.getUTCFullYear() !== yil ||
    d.getUTCMonth() !== ay - 1 ||
    d.getUTCDate() !== gun
  ) {
    return null;
  }
  return { yil, ay, gun };
}

/** İktisap tarihinden tam 5 takvim yılı sonraki muafiyet sınır tarihi (YYYY-MM-DD). */
export function besYilTamamlanmaTarihiHesapla(iktisapIso: string): string | null {
  const t = tarihAyristir(iktisapIso);
  if (!t) return null;
  const hedefYil = t.yil + 5;
  // 29 Şubat iktisabı -> 5 yıl sonraki yıl artık değilse 28 Şubat yerine 1 Mart (tam 5 yıl)
  const hedefTarih = new Date(Date.UTC(hedefYil, t.ay - 1, t.gun));
  const y = hedefTarih.getUTCFullYear();
  const m = String(hedefTarih.getUTCMonth() + 1).padStart(2, "0");
  const d = String(hedefTarih.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** GVK Mükerrer 81 gereği işlemden bir önceki takvim ayını (YYYY-MM) döndürür. */
export function oncekiAyAnahtari(iso: string): string | null {
  const t = tarihAyristir(iso);
  if (!t) return null;
  const d = new Date(Date.UTC(t.yil, t.ay - 2, 1));
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function gunFarki(baslangicIso: string, bitisIso: string): number {
  const b1 = tarihAyristir(baslangicIso)!;
  const b2 = tarihAyristir(bitisIso)!;
  const t1 = Date.UTC(b1.yil, b1.ay - 1, b1.gun);
  const t2 = Date.UTC(b2.yil, b2.ay - 1, b2.gun);
  return Math.round((t2 - t1) / 86_400_000);
}

/** Artan oranlı gelir vergisi tarifesine göre marjinal vergi hesabı (mevcut diğer matrah dikkate alınır). */
export function artanOranliVergiHesapla(
  matrah: number,
  dilimler: readonly VergiDilimi[],
  mevcutMatrah = 0,
): { toplamVergi: number; kirilim: DilimKirilimi[] } {
  if (matrah <= 0) return { toplamVergi: 0, kirilim: [] };

  let kalan = matrah;
  let taban = Math.max(0, mevcutMatrah);
  let toplamVergi = 0;
  const kirilim: DilimKirilimi[] = [];

  let oncekiSinir = 0;
  for (const d of dilimler) {
    const sinir = d.ustSinir ?? Number.POSITIVE_INFINITY;
    if (taban >= sinir) {
      oncekiSinir = sinir;
      continue;
    }
    const dilimBaslangic = Math.max(oncekiSinir, taban);
    const dilimKapasite = sinir - dilimBaslangic;
    const buDilimde = Math.min(kalan, dilimKapasite);

    if (buDilimde > 0) {
      const vergi = Math.round(buDilimde * d.oran * 100) / 100;
      toplamVergi += vergi;
      kirilim.push({
        oran: d.oran,
        dilimMatrahi: Math.round(buDilimde * 100) / 100,
        dilimVergisi: vergi,
      });
      kalan -= buDilimde;
      taban += buDilimde;
    }

    oncekiSinir = sinir;
    if (kalan <= 0) break;
  }

  return {
    toplamVergi: Math.round(toplamVergi * 100) / 100,
    kirilim,
  };
}

export function degerArtisKazanciHesapla(girdi: DegerArtisGirdisi): DegerArtisSonucu {
  const uyarilar: string[] = [];

  const iktisap = tarihAyristir(girdi.iktisapTarihi);
  const satis = tarihAyristir(girdi.satisTarihi);
  const payYuzde = girdi.mulkiyetPayiYuzde ?? 100;
  const payOrani = Math.max(0.01, Math.min(1, payYuzde / 100));
  const gider = Math.max(0, girdi.indirilebilirGiderler ?? 0);

  const bosTaban: Omit<DegerArtisSonucu, "durum" | "baslik" | "aciklama"> = {
    uyarilar,
    eldeTutmaGun: 0,
    besYilTamamlanmaTarihi: "",
    besYilDolduMu: false,
    besYilIlerlemeYuzde: 0,
    kalanGun: 0,
    vergiYili: satis?.yil ?? new Date().getFullYear(),
    tebligAdi: null,
    alisEndeksAyi: oncekiAyAnahtari(girdi.iktisapTarihi) ?? "",
    satisEndeksAyi: oncekiAyAnahtari(girdi.satisTarihi) ?? "",
    alisEndeksi: null,
    satisEndeksi: null,
    endeksArtisOrani: null,
    endekslemeUygulandi: false,
    payOrani,
    payliAlisBedeli: Math.round(Math.max(0, girdi.iktisapBedeli) * payOrani),
    payliSatisBedeli: Math.round(Math.max(0, girdi.satisBedeli) * payOrani),
    endekslenmisMaliyet: Math.round(Math.max(0, girdi.iktisapBedeli) * payOrani),
    indirilebilirGider: Math.round(gider * payOrani),
    safiDegerArtisi: 0,
    uygulananIstisna: 0,
    vergiMatrahi: 0,
    tahminiGelirVergisi: 0,
    efektifVergiOrani: 0,
    tahminiNetSatisGeliri: Math.round(
      Math.max(0, girdi.satisBedeli) * payOrani - gider * payOrani,
    ),
    dilimKirilimi: [],
  };

  if (
    !iktisap ||
    !satis ||
    !Number.isFinite(girdi.iktisapBedeli) ||
    !Number.isFinite(girdi.satisBedeli) ||
    girdi.iktisapBedeli < 0 ||
    girdi.satisBedeli <= 0
  ) {
    return {
      ...bosTaban,
      durum: "hatali_girdi",
      baslik: "Geçersiz tarih veya tutar girdisi",
      aciklama: "İktisap ve satış tarihleri ile pozitif satış bedeli geçerli biçimde girilmelidir.",
    };
  }

  const eldeTutmaGun = gunFarki(girdi.iktisapTarihi, girdi.satisTarihi);
  if (eldeTutmaGun < 0) {
    return {
      ...bosTaban,
      durum: "hatali_girdi",
      baslik: "Satış tarihi iktisap tarihinden önce olamaz",
      aciklama: "Planlanan veya gerçekleşen satış tarihi, taşınmazın edinim tarihinden sonra olmalıdır.",
    };
  }

  const besYilTarihi = besYilTamamlanmaTarihiHesapla(girdi.iktisapTarihi)!;
  const toplamBesYilGun = Math.max(1, gunFarki(girdi.iktisapTarihi, besYilTarihi));
  const kalanGun = Math.max(0, gunFarki(girdi.satisTarihi, besYilTarihi));
  const besYilDolduMu = kalanGun === 0;
  const besYilIlerlemeYuzde = Math.min(
    100,
    Math.round((eldeTutmaGun / toplamBesYilGun) * 100),
  );

  const temelSureli = {
    ...bosTaban,
    eldeTutmaGun,
    besYilTamamlanmaTarihi: besYilTarihi,
    besYilDolduMu,
    besYilIlerlemeYuzde,
    kalanGun,
  };

  // 1) İvazsız iktisap istisnası (Miras veya Bağış — GVK Mükerrer 80/6)
  if (girdi.iktisapSekli === "miras" || girdi.iktisapSekli === "bagis") {
    return {
      ...temelSureli,
      durum: "ivazsiz_muaf",
      baslik: "İvazsız iktisap — Değer artış kazancı vergisinden muaftır",
      aciklama:
        "193 sayılı GVK Mükerrer 80/6 uyarınca miras veya bağış yoluyla (ivazsız) edinilen gayrimenkullerin satışı, 5 yıllık süre dolmamış olsa dahi değer artış kazancı vergisine tabi değildir.",
    };
  }

  if (girdi.iktisapSekli === "kat_karsiligi") {
    uyarilar.push(
      "Kat karşılığı inşaat veya cins değişikliğinde hukuki iktisap tarihi tapu tescil tarihinden farklı (fiili kullanım / yapı kullanma izin tarihi) olabilir; mali müşavir teyidi önerilir.",
    );
  }

  // 2) 5 yıllık elde tutma süresi tamamlandıysa vergi doğmaz
  if (besYilDolduMu) {
    return {
      ...temelSureli,
      durum: "bes_yil_muaf",
      baslik: "5 yıllık elde tutma süresi tamamlandı — Vergi yükümlülüğü doğmaz",
      aciklama: `Taşınmaz ${besYilTarihi} tarihi itibarıyla 5 yıllık yasal süreyi doldurduğundan elde edilen satış kazancı değer artış kazancı vergisinden muaftır.`,
    };
  }

  // 3) Vergi yılı tarifesi kontrolü (2024, 2025, 2026)
  const tarife = VERGI_TARIFELERI[satis.yil];
  if (!tarife) {
    uyarilar.push(
      `${satis.yil} yılı için resmi GİB gelir vergisi tarifesi ve istisna tutarı henüz yayımlanmamıştır; gelecek yılların vergi oranları garanti edilemez.`,
    );
    return {
      ...temelSureli,
      durum: "eksik_veri",
      baslik: `${satis.yil} yılı resmi vergi tarifesi henüz yayımlanmadı`,
      aciklama:
        "Kesinleşmemiş bir vergi yılı seçildi. Karşılaştırma için 2025 veya 2026 satış yılıyla senaryo analizi yapabilirsiniz.",
    };
  }

  // 4) Yİ-ÜFE endeksleme kontrolü (alış ayından bir önceki ay -> satış ayından bir önceki ay)
  const alisAy = oncekiAyAnahtari(girdi.iktisapTarihi)!;
  const satisAy = oncekiAyAnahtari(girdi.satisTarihi)!;
  const alisEndeksi =
    girdi.manuelAlisEndeksi != null && girdi.manuelAlisEndeksi > 0
      ? girdi.manuelAlisEndeksi
      : (YI_UFE_REFERANS[alisAy] ?? null);
  const satisEndeksi =
    girdi.manuelSatisEndeksi != null && girdi.manuelSatisEndeksi > 0
      ? girdi.manuelSatisEndeksi
      : (YI_UFE_REFERANS[satisAy] ?? null);

  if (alisEndeksi == null || satisEndeksi == null) {
    uyarilar.push(
      `Eksik TÜİK Yİ-ÜFE verisi: ${alisEndeksi == null ? `${alisAy} (alış öncesi ay)` : ""}${
        alisEndeksi == null && satisEndeksi == null ? " ve " : ""
      }${satisEndeksi == null ? `${satisAy} (satış öncesi ay)` : ""} için resmi endeks değerini manuel girebilirsiniz.`,
    );
    return {
      ...temelSureli,
      tebligAdi: tarife.teblig,
      alisEndeksAyi: alisAy,
      satisEndeksAyi: satisAy,
      alisEndeksi,
      satisEndeksi,
      durum: "eksik_veri",
      baslik: "Eksik Yİ-ÜFE endeksi nedeniyle kesin tahmin yapılamıyor",
      aciklama:
        "Gelecek veya yayımlanmamış dönemlerin enflasyon endeksi uydurulmaz. Resmi TÜİK Yİ-ÜFE değerini manuel girerek hesaplamayı tamamlayabilirsiniz.",
    };
  }

  const endeksArtisOrani = (satisEndeksi - alisEndeksi) / alisEndeksi;
  const endekslemeUygulandi = endeksArtisOrani >= tarife.yiUfeEsikOrani;

  const payliAlis = girdi.iktisapBedeli * payOrani;
  const payliSatis = girdi.satisBedeli * payOrani;
  const payliGider = gider * payOrani;

  const endekslenmisMaliyet = endekslemeUygulandi
    ? Math.round(payliAlis * (satisEndeksi / alisEndeksi) * 100) / 100
    : Math.round(payliAlis * 100) / 100;

  if (!endekslemeUygulandi) {
    uyarilar.push(
      `Yİ-ÜFE artış oranı (%${(endeksArtisOrani * 100).toFixed(2)}) yasal %10 eşiğinin altında kaldığı için GVK Mükerrer 81 gereği maliyet bedeli endekslemesi uygulanmamıştır.`,
    );
  }

  const safiDegerArtisi =
    Math.round((payliSatis - endekslenmisMaliyet - payliGider) * 100) / 100;

  if (safiDegerArtisi <= 0) {
    return {
      ...temelSureli,
      tebligAdi: tarife.teblig,
      alisEndeksAyi: alisAy,
      satisEndeksAyi: satisAy,
      alisEndeksi,
      satisEndeksi,
      endeksArtisOrani,
      endekslemeUygulandi,
      endekslenmisMaliyet,
      safiDegerArtisi,
      tahminiNetSatisGeliri: Math.round((payliSatis - payliGider) * 100) / 100,
      durum: "zarar_veya_sifir",
      baslik: "Reel değer artışı oluşmadı — Vergi çıkmaz",
      aciklama:
        "Endekslenmiş iktisap maliyeti ve indirilebilir satış giderleri düşüldüğünde pozitif safi kazanç oluşmamaktadır.",
    };
  }

  const kalanIstisnaHakki = Math.max(
    0,
    tarife.degerArtisIstisnasi - Math.max(0, girdi.kullanilmisIstisna ?? 0),
  );
  const uygulananIstisna = Math.min(safiDegerArtisi, kalanIstisnaHakki);
  const vergiMatrahi =
    Math.round(Math.max(0, safiDegerArtisi - uygulananIstisna) * 100) / 100;

  if (vergiMatrahi <= 0) {
    return {
      ...temelSureli,
      tebligAdi: tarife.teblig,
      alisEndeksAyi: alisAy,
      satisEndeksAyi: satisAy,
      alisEndeksi,
      satisEndeksi,
      endeksArtisOrani,
      endekslemeUygulandi,
      endekslenmisMaliyet,
      safiDegerArtisi,
      uygulananIstisna,
      vergiMatrahi: 0,
      tahminiNetSatisGeliri: Math.round((payliSatis - payliGider) * 100) / 100,
      durum: "istisna_alti",
      baslik: "Hesaplanan kazanç yıllık istisna sınırının altında kalmaktadır",
      aciklama: `${satis.yil} yılı ${tarife.degerArtisIstisnasi.toLocaleString("tr-TR")} TL istisna tutarı uygulandığında vergiye tabi matrah sıfırdır; beyanname yükümlülüğü doğmaz.`,
    };
  }

  const { toplamVergi, kirilim } = artanOranliVergiHesapla(
    vergiMatrahi,
    tarife.ucretDisiDilimler,
    girdi.digerVergiyeTabiGelir ?? 0,
  );

  const efektifVergiOrani =
    safiDegerArtisi > 0 ? Math.round((toplamVergi / safiDegerArtisi) * 1000) / 10 : 0;
  const tahminiNetSatisGeliri =
    Math.round((payliSatis - payliGider - toplamVergi) * 100) / 100;

  return {
    ...temelSureli,
    tebligAdi: tarife.teblig,
    alisEndeksAyi: alisAy,
    satisEndeksAyi: satisAy,
    alisEndeksi,
    satisEndeksi,
    endeksArtisOrani,
    endekslemeUygulandi,
    endekslenmisMaliyet,
    safiDegerArtisi,
    uygulananIstisna,
    vergiMatrahi,
    tahminiGelirVergisi: toplamVergi,
    efektifVergiOrani,
    tahminiNetSatisGeliri,
    dilimKirilimi: kirilim,
    durum: "vergi_cikar",
    baslik: "Vergi yükümlülüğü oluşabilir",
    aciklama: `5 yıllık elde tutma süresi henüz tamamlanmadığından (${kalanGun} gün kaldı), ${satis.yil} yılı ücret dışı gelir vergisi tarifesine göre izleyen yılın Mart ayında Hazır Beyan üzerinden beyan gerekebilir.`,
  };
}
