export type MetroIstasyonu = {
  ad: string;
  hat: string;
  il: string;
  lat: number;
  lng: number;
};

/**
 * Türkiye büyükşehirlerindeki başlıca metro / raylı sistem istasyonlarının
 * gerçek GPS koordinatları (harici API maliyeti olmadan yerel katman).
 */
export const METRO_ISTASYONLARI: MetroIstasyonu[] = [
  // ANKARA (M1-M2-M3-M4 & Ankaray)
  { ad: "Kızılay", hat: "M1 / M2 / Ankaray", il: "Ankara", lat: 39.9208, lng: 32.8541 },
  { ad: "Sıhhiye", hat: "M1", il: "Ankara", lat: 39.9292, lng: 32.8544 },
  { ad: "Ulus", hat: "M1", il: "Ankara", lat: 39.9415, lng: 32.8543 },
  { ad: "AKM", hat: "M1 / M4", il: "Ankara", lat: 39.9462, lng: 32.8415 },
  { ad: "Batıkent", hat: "M1 / M3", il: "Ankara", lat: 39.9693, lng: 32.7347 },
  { ad: "Eryaman 1-2", hat: "M3", il: "Ankara", lat: 39.9815, lng: 32.6339 },
  { ad: "OSB-Törekent", hat: "M3", il: "Ankara", lat: 39.9882, lng: 32.5675 },
  { ad: "Söğütözü", hat: "M2", il: "Ankara", lat: 39.9114, lng: 32.8091 },
  { ad: "ODTÜ", hat: "M2", il: "Ankara", lat: 39.9037, lng: 32.7848 },
  { ad: "Bilkent", hat: "M2", il: "Ankara", lat: 39.8878, lng: 32.7623 },
  { ad: "Ümitköy", hat: "M2", il: "Ankara", lat: 39.8952, lng: 32.6952 },
  { ad: "Çayyolu", hat: "M2", il: "Ankara", lat: 39.8886, lng: 32.6774 },
  { ad: "Koru", hat: "M2", il: "Ankara", lat: 39.8842, lng: 32.6581 },
  { ad: "AŞTİ", hat: "Ankaray", il: "Ankara", lat: 39.9182, lng: 32.8126 },
  { ad: "Bahçelievler", hat: "Ankaray", il: "Ankara", lat: 39.9219, lng: 32.8258 },
  { ad: "Dikimevi", hat: "Ankaray", il: "Ankara", lat: 39.9324, lng: 32.8781 },
  { ad: "Gar", hat: "M4", il: "Ankara", lat: 39.9367, lng: 32.8452 },
  { ad: "Dutluk", hat: "M4", il: "Ankara", lat: 39.9822, lng: 32.8669 },
  { ad: "Şehitler (Keçiören)", hat: "M4", il: "Ankara", lat: 39.9974, lng: 32.8628 },

  // İSTANBUL (M1-M2-M4-M5-M7-M11 & Marmaray)
  { ad: "Taksim", hat: "M2", il: "İstanbul", lat: 41.0369, lng: 28.9850 },
  { ad: "Şişhane", hat: "M2", il: "İstanbul", lat: 41.0286, lng: 28.9728 },
  { ad: "Yenikapı", hat: "M1 / M2 / Marmaray", il: "İstanbul", lat: 41.0052, lng: 28.9525 },
  { ad: "Vezneciler", hat: "M2", il: "İstanbul", lat: 41.0145, lng: 28.9598 },
  { ad: "Osmanbey", hat: "M2", il: "İstanbul", lat: 41.0537, lng: 28.9875 },
  { ad: "Şişli - Mecidiyeköy", hat: "M2 / M7", il: "İstanbul", lat: 41.0666, lng: 28.9949 },
  { ad: "Gayrettepe", hat: "M2 / M11", il: "İstanbul", lat: 41.0684, lng: 29.0078 },
  { ad: "Levent", hat: "M2 / M6", il: "İstanbul", lat: 41.0772, lng: 29.0127 },
  { ad: "4. Levent", hat: "M2", il: "İstanbul", lat: 41.0847, lng: 29.0067 },
  { ad: "İTÜ - Ayazağa", hat: "M2", il: "İstanbul", lat: 41.1066, lng: 29.0218 },
  { ad: "Hacıosman", hat: "M2", il: "İstanbul", lat: 41.1404, lng: 29.0332 },
  { ad: "Kağıthane", hat: "M7 / M11", il: "İstanbul", lat: 41.0797, lng: 28.9693 },
  { ad: "Mahmutbey", hat: "M3 / M7", il: "İstanbul", lat: 41.0554, lng: 28.8295 },
  { ad: "Bakırköy - İncirli", hat: "M1A / M3", il: "İstanbul", lat: 40.9963, lng: 28.8752 },
  { ad: "Ataköy", hat: "M9 / Marmaray", il: "İstanbul", lat: 40.9806, lng: 28.8569 },
  { ad: "Başakşehir - Metrokent", hat: "M3", il: "İstanbul", lat: 41.1059, lng: 28.8027 },
  { ad: "Kadıköy", hat: "M4", il: "İstanbul", lat: 40.9904, lng: 29.0212 },
  { ad: "Ayrılık Çeşmesi", hat: "M4 / Marmaray", il: "İstanbul", lat: 41.0001, lng: 29.0301 },
  { ad: "Üsküdar", hat: "M5 / Marmaray", il: "İstanbul", lat: 41.0257, lng: 29.0147 },
  { ad: "Altunizade", hat: "M5", il: "İstanbul", lat: 41.0214, lng: 29.0480 },
  { ad: "Ümraniye", hat: "M5", il: "İstanbul", lat: 41.0246, lng: 29.0939 },
  { ad: "Çekmeköy", hat: "M5", il: "İstanbul", lat: 41.0205, lng: 29.1803 },
  { ad: "Göztepe", hat: "M4", il: "İstanbul", lat: 40.9881, lng: 29.0699 },
  { ad: "Bostancı", hat: "M4 / M8 / Marmaray", il: "İstanbul", lat: 40.9532, lng: 29.0956 },
  { ad: "Kartal", hat: "M4", il: "İstanbul", lat: 40.9061, lng: 29.1897 },
  { ad: "Pendik", hat: "M4", il: "İstanbul", lat: 40.8886, lng: 29.2398 },
  { ad: "Sabiha Gökçen", hat: "M4", il: "İstanbul", lat: 40.9059, lng: 29.3156 },

  // İZMİR (M1)
  { ad: "Fahrettin Altay", hat: "M1", il: "İzmir", lat: 38.3969, lng: 27.0691 },
  { ad: "Üçyol", hat: "M1", il: "İzmir", lat: 38.4063, lng: 27.1206 },
  { ad: "Konak", hat: "M1", il: "İzmir", lat: 38.4184, lng: 27.1286 },
  { ad: "Çankaya", hat: "M1", il: "İzmir", lat: 38.4234, lng: 27.1361 },
  { ad: "Basmane", hat: "M1", il: "İzmir", lat: 38.4227, lng: 27.1436 },
  { ad: "Halkapınar", hat: "M1 / İZBAN", il: "İzmir", lat: 38.4328, lng: 27.1674 },
  { ad: "Bornova", hat: "M1", il: "İzmir", lat: 38.4581, lng: 27.2136 },
  { ad: "Evka 3", hat: "M1", il: "İzmir", lat: 38.4648, lng: 27.2292 },

  // BURSA (Bursaray)
  { ad: "Üniversite", hat: "Bursaray M2", il: "Bursa", lat: 40.2286, lng: 28.8712 },
  { ad: "Emek", hat: "Bursaray M1", il: "Bursa", lat: 40.2564, lng: 28.9478 },
  { ad: "Acemler", hat: "Bursaray M1/M2", il: "Bursa", lat: 40.2094, lng: 29.0108 },
  { ad: "Osmangazi", hat: "Bursaray M1/M2", il: "Bursa", lat: 40.1931, lng: 29.0558 },
  { ad: "Şehreküstü", hat: "Bursaray M1/M2", il: "Bursa", lat: 40.1849, lng: 29.0631 },
  { ad: "Arabayatağı", hat: "Bursaray M1/M2", il: "Bursa", lat: 40.1904, lng: 29.1181 },

  // ADANA (Adana Metro)
  { ad: "Hastane", hat: "Adana Metro", il: "Adana", lat: 37.0241, lng: 35.2581 },
  { ad: "Vilayet", hat: "Adana Metro", il: "Adana", lat: 36.9936, lng: 35.3249 },
  { ad: "İstiklal", hat: "Adana Metro", il: "Adana", lat: 36.9901, lng: 35.3318 },
  { ad: "Akıncılar", hat: "Adana Metro", il: "Adana", lat: 36.9896, lng: 35.3519 },
];
