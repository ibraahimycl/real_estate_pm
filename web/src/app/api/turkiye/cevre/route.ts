import { NextRequest, NextResponse } from "next/server";

export type CevreKategori = "ulasim" | "saglik" | "egitim" | "yasam";

export type CevrePoi = {
  id: string;
  ad: string;
  kategori: CevreKategori;
  altTur: string;
  lat: number;
  lng: number;
  mesafeMetre: number;
  yurumeDk: number;
};

export type CevreYaniti = {
  kaynak: "canli_osm" | "yogun";
  skor: number;
  altSkorlar: Record<CevreKategori, number>;
  sayilar: Record<CevreKategori, number>;
  noktalar: CevrePoi[];
};

const ONBELLEK = new Map<string, { zaman: number; veri: CevreYaniti }>();
const TTL_MS = 1000 * 60 * 60 * 6; // 6 saat

function haversineMetre(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6_371_000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function siniflandir(tags: Record<string, string>): {
  kategori: CevreKategori;
  altTur: string;
  varsayilanAd: string;
} | null {
  if (
    tags.railway === "station" ||
    tags.railway === "subway_entrance" ||
    tags.railway === "tram_stop" ||
    tags.station === "subway"
  ) {
    return { kategori: "ulasim", altTur: "Raylı Sistem", varsayilanAd: "Metro / Tramvay Durağı" };
  }
  if (tags.amenity === "ferry_terminal") {
    return { kategori: "ulasim", altTur: "Vapur İskelesi", varsayilanAd: "Vapur İskelesi" };
  }
  if (tags.highway === "bus_stop" || tags.public_transport === "platform") {
    return { kategori: "ulasim", altTur: "Otobüs Durağı", varsayilanAd: "Otobüs Durağı" };
  }
  if (tags.amenity === "hospital" || tags.amenity === "clinic") {
    return { kategori: "saglik", altTur: "Hastane / Klinik", varsayilanAd: "Sağlık Merkezi" };
  }
  if (tags.amenity === "pharmacy") {
    return { kategori: "saglik", altTur: "Eczane", varsayilanAd: "Eczane" };
  }
  if (tags.amenity === "university" || tags.amenity === "college") {
    return { kategori: "egitim", altTur: "Üniversite", varsayilanAd: "Üniversite Kampüsü" };
  }
  if (tags.amenity === "school" || tags.amenity === "kindergarten") {
    return { kategori: "egitim", altTur: "Okul", varsayilanAd: "Eğitim Kurumu" };
  }
  if (tags.leisure === "park") {
    return { kategori: "yasam", altTur: "Park", varsayilanAd: "Mahalle Parkı" };
  }
  if (tags.shop === "supermarket" || tags.shop === "mall") {
    return { kategori: "yasam", altTur: "Market / AVM", varsayilanAd: "Süpermarket" };
  }
  return null;
}

function kategoriPuani(mesafeler: number[], hedefAdet: number): number {
  if (mesafeler.length === 0) return 15;
  const enYakin = mesafeler[0];
  const yakinlikPuani = enYakin <= 300 ? 60 : enYakin <= 600 ? 48 : enYakin <= 950 ? 35 : 22;
  const yogunlukPuani = Math.min(40, Math.round((mesafeler.length / hedefAdet) * 40));
  return Math.min(100, yakinlikPuani + yogunlukPuani);
}

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lng = Number(req.nextUrl.searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 35 || lat > 43 || lng < 25 || lng > 46) {
    return NextResponse.json({ error: "Geçersiz Türkiye koordinatı" }, { status: 400 });
  }

  const anahtar = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const onbellek = ONBELLEK.get(anahtar);
  if (onbellek && Date.now() - onbellek.zaman < TTL_MS) {
    return NextResponse.json(onbellek.veri);
  }

  const sorgu = `
    [out:json][timeout:8];
    (
      node(around:1200,${lat},${lng})["railway"~"station|subway_entrance|tram_stop"];
      node(around:800,${lat},${lng})["highway"="bus_stop"];
      node(around:1200,${lat},${lng})["amenity"~"hospital|clinic|pharmacy|school|university|ferry_terminal"];
      way(around:1200,${lat},${lng})["amenity"~"hospital|school|university"];
      way(around:1000,${lat},${lng})["leisure"="park"];
      node(around:900,${lat},${lng})["shop"~"supermarket|mall"];
    );
    out center 120;
  `;

  type OsmElement = {
    type: string;
    id: number;
    lat?: number;
    lon?: number;
    center?: { lat: number; lon: number };
    tags?: Record<string, string>;
  };

  let elements: OsmElement[] | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7500);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "WemaxEmlakYonetimPlatformu/1.0",
        },
        body: `data=${encodeURIComponent(sorgu)}`,
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const json = (await res.json()) as { elements?: OsmElement[] };
      if (Array.isArray(json.elements)) {
        elements = json.elements;
        break;
      }
    } catch {
      // Sonraki Overpass sunucusunu dene
    }
  }

  if (!elements) {
    return NextResponse.json<CevreYaniti>({
      kaynak: "yogun",
      skor: 0,
      altSkorlar: { ulasim: 0, saglik: 0, egitim: 0, yasam: 0 },
      sayilar: { ulasim: 0, saglik: 0, egitim: 0, yasam: 0 },
      noktalar: [],
    });
  }

  const tumNoktalar: CevrePoi[] = [];
  const gorulenAdlar = new Set<string>();

  for (const el of elements) {
    const tags = el.tags ?? {};
    const sinif = siniflandir(tags);
    if (!sinif) continue;

    const pLat = el.lat ?? el.center?.lat;
    const pLng = el.lon ?? el.center?.lon;
    if (pLat == null || pLng == null) continue;

    const ad = (tags.name || tags["name:tr"] || sinif.varsayilanAd).trim();
    const benzersiz = `${sinif.kategori}|${ad.toLocaleLowerCase("tr-TR")}`;
    if (gorulenAdlar.has(benzersiz)) continue;
    gorulenAdlar.add(benzersiz);

    const mesafeMetre = haversineMetre(lat, lng, pLat, pLng);
    tumNoktalar.push({
      id: `${el.type}-${el.id}`,
      ad,
      kategori: sinif.kategori,
      altTur: sinif.altTur,
      lat: pLat,
      lng: pLng,
      mesafeMetre,
      yurumeDk: Math.max(1, Math.round(mesafeMetre / 78)),
    });
  }

  tumNoktalar.sort((a, b) => a.mesafeMetre - b.mesafeMetre);

  const kategoriListesi: Record<CevreKategori, CevrePoi[]> = {
    ulasim: tumNoktalar.filter((n) => n.kategori === "ulasim"),
    saglik: tumNoktalar.filter((n) => n.kategori === "saglik"),
    egitim: tumNoktalar.filter((n) => n.kategori === "egitim"),
    yasam: tumNoktalar.filter((n) => n.kategori === "yasam"),
  };

  const altSkorlar: Record<CevreKategori, number> = {
    ulasim: kategoriPuani(kategoriListesi.ulasim.map((x) => x.mesafeMetre), 5),
    saglik: kategoriPuani(kategoriListesi.saglik.map((x) => x.mesafeMetre), 4),
    egitim: kategoriPuani(kategoriListesi.egitim.map((x) => x.mesafeMetre), 4),
    yasam: kategoriPuani(kategoriListesi.yasam.map((x) => x.mesafeMetre), 6),
  };

  const skor = Math.round(
    altSkorlar.ulasim * 0.34 +
      altSkorlar.yasam * 0.26 +
      altSkorlar.saglik * 0.2 +
      altSkorlar.egitim * 0.2,
  );

  // Harita + kart için her kategoriden en yakın 4 gerçek nokta
  const secilenNoktalar = [
    ...kategoriListesi.ulasim.slice(0, 4),
    ...kategoriListesi.saglik.slice(0, 4),
    ...kategoriListesi.egitim.slice(0, 4),
    ...kategoriListesi.yasam.slice(0, 4),
  ];

  const yanit: CevreYaniti = {
    kaynak: "canli_osm",
    skor,
    altSkorlar,
    sayilar: {
      ulasim: kategoriListesi.ulasim.length,
      saglik: kategoriListesi.saglik.length,
      egitim: kategoriListesi.egitim.length,
      yasam: kategoriListesi.yasam.length,
    },
    noktalar: secilenNoktalar,
  };

  ONBELLEK.set(anahtar, { zaman: Date.now(), veri: yanit });
  return NextResponse.json(yanit);
}
