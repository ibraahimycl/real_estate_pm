/**
 * KVKK (6698 sayılı Kanun), KVKK 2026/347 İlke Kararı ve 6563 sayılı ETK kapsamında
 * platformun gerçek veri işleme faaliyetlerine göre hazırlanmış taslak metinler.
 *
 * ÖNEMLİ: Öğrenci projesi kapsamında hazırlanmış taslak metinlerdir; ticari
 * kullanıma geçmeden önce hukuk müşaviri tarafından gözden geçirilmelidir.
 */

export type HukukiBelge = {
  slug: string;
  baslik: string;
  kisaBaslik: string;
  surum: string;
  yururluk: string;
  kategori:
    | "Bilgilendirme (Rıza Değildir)"
    | "Sözleşme / Koşul"
    | "İsteğe Bağlı Açık Rıza / İzin";
  ozet: string;
  bolumler: { baslik: string; paragraflar: string[] }[];
};

export const HUKUKI_BELGELER: HukukiBelge[] = [
  {
    slug: "kvkk-aydinlatma",
    baslik: "KVKK Kişisel Verilerin İşlenmesi Aydınlatma Metni",
    kisaBaslik: "KVKK Aydınlatma Metni",
    surum: "v1.0-2026",
    yururluk: "2026",
    kategori: "Bilgilendirme (Rıza Değildir)",
    ozet: "6698 sayılı KVKK m.10 ve KVK Kurulu'nun 18.02.2026 tarihli 2026/347 sayılı İlke Kararı uyarınca yalnızca bilgilendirme amaçlıdır; açık rıza metninden ayrıdır.",
    bolumler: [
      {
        baslik: "1. Veri Sorumlusu ve Kapsam",
        paragraflar: [
          "Wemax Emlak Yönetim Ltd. Şti. (Wemax Emlak Platformu), 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu sıfatıyla kişisel verilerinizi aşağıda belirtilen amaç ve hukuki sebepler çerçevesinde işlemektedir.",
          "KVK Kurulu'nun 18.02.2026 tarihli ve 2026/347 sayılı İlke Kararı gereğince bu metin yalnızca aydınlatma (bilgilendirme) yükümlülüğü kapsamındadır; içeriğine rıza gösterilmesi istenmez.",
        ],
      },
      {
        baslik: "2. İşlenen Kişisel Veri Kategorileri (Gerçek Uygulama Davranışı)",
        paragraflar: [
          "Üyelik ve Profil: Ad, soyad, e-posta adresi, cep telefonu (ve isteğe bağlı ev telefonu, il/ilçe/adres).",
          "Sözleşme Süreçleri: Yalnızca kira/aracılık sözleşmesi gibi hukuki yükümlülük gerektiren işlemlerde T.C. Kimlik Numarası (sıradan ilan ziyaretçilerinden veya favori ekleyen üyelerden zorunlu TCKN toplanmaz; arayüzlerde maskelenir).",
          "Platform Etkileşimleri: Kayıtlı arama talepleri, randevu tarih tercihleri, ilan favorileri, ilan görüntülenme sayıları ve anonimleştirilmiş arama kriter logları.",
        ],
      },
      {
        baslik: "3. Hukuki Sebepler (KVKK m.5/2)",
        paragraflar: [
          "Hesap oluşturma, ilan yayınlama, randevu planlama ve kira sözleşmesi süreçleri 'bir sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olması' (m.5/2-c) ve 'veri sorumlusunun hukuki yükümlülüğünü yerine getirebilmesi' (m.5/2-ç) sebeplerine dayanır. Bu işlemler için gereksiz açık rıza talep edilmez.",
          "Ticari elektronik ileti ve isteğe bağlı kampanya bildirimleri ise yalnızca ayrı ve özgür iradeyle verilen onay bulunması halinde işlenir.",
        ],
      },
      {
        baslik: "4. İlgili Kişinin Hakları (KVKK m.11)",
        paragraflar: [
          "Üyeler, Hesabım > Gizlilik Merkezi ekranından işlenen verilerine erişim, düzeltme, isteğe bağlı izinleri geri çekme ve silme/anonimleştirme taleplerini iletebilirler. Yasal saklama süresi devam eden imzalı sözleşme ve işlem kayıtları mevzuat gereği korunur.",
        ],
      },
    ],
  },
  {
    slug: "gizlilik-politikasi",
    baslik: "Gizlilik ve Veri Güvenliği Politikası",
    kisaBaslik: "Gizlilik Politikası",
    surum: "v1.0-2026",
    yururluk: "2026",
    kategori: "Bilgilendirme (Rıza Değildir)",
    ozet: "Veri minimizasyonu, rol tabanlı erişim kontrolü (RLS), hassas alan maskeleme ve güvenli oturum ilkelerini açıklar.",
    bolumler: [
      {
        baslik: "1. Veri Minimizasyonu ve Erişim Sınırları",
        paragraflar: [
          "Herkese açık ilan listesi (ilanlar_public görünümü) mülk sahibinin kimlik, telefon ve açık adres bilgilerini kesinlikle dışarıda bırakır.",
          "PostgreSQL Satır Düzeyi Güvenlik (RLS) politikaları ile her müşteri yalnızca kendi profil, favori, talep, randevu ve sözleşme kayıtlarına erişebilir.",
        ],
      },
      {
        baslik: "2. Güvenlik Tedbirleri",
        paragraflar: [
          "Parolalar kimlik doğrulama altyapısı tarafından güvenli biçimde özetlenir (hash); hiçbir log veya hata mesajında parola, sıfırlama kodu veya açık TCKN yazdırılmaz.",
          "Yüklenen ilan görselleri istemci MIME başlığına güvenilmeden sunucu tarafında ikili dosya imzası (magic bytes) kontrolünden geçirilir.",
        ],
      },
    ],
  },
  {
    slug: "uyelik-sozlesmesi",
    baslik: "Üyelik Sözleşmesi",
    kisaBaslik: "Üyelik Sözleşmesi",
    surum: "v1.0-2026",
    yururluk: "2026",
    kategori: "Sözleşme / Koşul",
    ozet: "Platform üyelerinin hesap güvenliği, ilan paylaşımı, randevu ve sözleşme araçlarını kullanım koşullarını düzenler.",
    bolumler: [
      {
        baslik: "1. Üyelik ve Hesap Güvenliği",
        paragraflar: [
          "Üye, kayıt sırasında doğru ve güncel iletişim bilgileri vermeyi ve hesap parolasını üçüncü kişilerle paylaşmamayı kabul eder.",
          "Hesap Güvenliği ekranından parola değişikliği, diğer cihazlardaki oturumları sonlandırma ve TOTP iki faktörlü doğrulama (2FA) ayarları yönetilebilir.",
        ],
      },
      {
        baslik: "2. Bilgilendirme ve Sorumluluk Sınırı",
        paragraflar: [
          "Platform üzerindeki vergi, tapu harcı, kira getirisi, kredi ve deprem yönetmeliği analizleri ön bilgilendirme amaçlıdır; resmi devlet onayı, mali müşavirlik veya tapu tescili yerine geçmez.",
        ],
      },
    ],
  },
  {
    slug: "kullanim-kosullari",
    baslik: "Platform Kullanım Koşulları",
    kisaBaslik: "Kullanım Koşulları",
    surum: "v1.0-2026",
    yururluk: "2026",
    kategori: "Sözleşme / Koşul",
    ozet: "İlan arama, AI Emlak Danışmanı kullanımı ve fikri mülkiyet sınırlarını tanımlar.",
    bolumler: [
      {
        baslik: "1. Hizmet Kapsamı",
        paragraflar: [
          "Platform, satılık ve kiralık emlak portföyünün incelenmesi, randevu talep edilmesi ve emlak ofisi süreçlerinin dijital takibi için sunulur.",
          "Kullanıcılar otomatik veri kazıma (scraping), sahte randevu/ilan girişi veya erişim kontrollerini aşmaya yönelik girişimlerde bulunamaz.",
        ],
      },
    ],
  },
  {
    slug: "acik-riza",
    baslik: "Açık Rıza Metni (Yalnızca Gerekli İşlemler)",
    kisaBaslik: "Açık Rıza Metni",
    surum: "v1.0-2026",
    yururluk: "2026",
    kategori: "İsteğe Bağlı Açık Rıza / İzin",
    ozet: "KVKK 2026/347 uyarınca yalnızca kanuni sebebe dayanmayan isteğe bağlı işlemler için ayrıştırılmıştır; hiçbir temel hizmetin ön şartı değildir.",
    bolumler: [
      {
        baslik: "1. Açık Rızanın Kapsamı ve Özgür İrade",
        paragraflar: [
          "Hesap oluşturma, ilan görüntüleme, favori ekleme ve randevu alma işlemleri açık rızaya bağlı değildir.",
          "AI Danışman üzerinden kayıtlı arama talebinize uygun yeni ilan düştüğünde proaktif bildirim gönderilmesi veya isteğe bağlı kampanya iletileri almanız yalnızca ayrı ve açık onayınızla etkinleşir; Gizlilik Merkezi'nden istediğiniz an geri çekebilirsiniz.",
        ],
      },
    ],
  },
  {
    slug: "ticari-ileti",
    baslik: "Ticari Elektronik İleti İzni (İYS Uyumlu)",
    kisaBaslik: "Ticari İleti İzni",
    surum: "v1.0-2026",
    yururluk: "2026",
    kategori: "İsteğe Bağlı Açık Rıza / İzin",
    ozet: "6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun kapsamında isteğe bağlı kampanya/fırsat iletişim izni.",
    bolumler: [
      {
        baslik: "1. İşlemsel Mesajlar ile Pazarlama İletilerinin Ayrımı",
        paragraflar: [
          "Şifre sıfırlama, hesap güvenliği uyarıları, randevu teyitleri ve sözleşme bildirimleri 'işlemsel/güvenlik iletisi' olup ticari ileti iznine tabi değildir.",
          "Yeni kampanya, bülten ve tanıtım iletileri ise tamamen isteğe bağlıdır; ön-seçili olarak sunulmaz ve Hesabım > Gizlilik Merkezi üzerinden tek tıkla geri çekilebilir.",
        ],
      },
    ],
  },
  {
    slug: "cerez-politikasi",
    baslik: "Çerez Politikası",
    kisaBaslik: "Çerez Politikası",
    surum: "v1.0-2026",
    yururluk: "2026",
    kategori: "Bilgilendirme (Rıza Değildir)",
    ozet: "Uygulamada kullanılan zorunlu oturum çerezlerini açıklar; üçüncü taraf reklam takip çerezi kullanılmaz.",
    bolumler: [
      {
        baslik: "1. Kullanılan Çerez Türleri",
        paragraflar: [
          "Zorunlu Oturum Çerezleri: Kimlik doğrulama ve oturum güvenliği için teknik olarak zorunludur.",
          "Platformumuzda üçüncü taraf reklam ağları veya davranışsal profilleme çerezleri kullanılmamaktadır.",
        ],
      },
    ],
  },
];

export function hukukiBelgeBul(slug: string): HukukiBelge | undefined {
  return HUKUKI_BELGELER.find((b) => b.slug === slug);
}
