import { NextRequest, NextResponse } from "next/server";

export type YakinDeprem = {
  id: string;
  buyukluk: number;
  derinlikKm: number;
  yer: string;
  zaman: string;
  mesafeKm: number;
  lat: number;
  lng: number;
};

const ONBELLEK = new Map<string, { zaman: number; depremler: YakinDeprem[] }>();
const TTL_MS = 1000 * 60 * 15; // 15 dakika

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lng = Number(req.nextUrl.searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 35 || lat > 43 || lng < 25 || lng > 46) {
    return NextResponse.json({ error: "Geçersiz koordinat" }, { status: 400 });
  }

  const anahtar = `${lat.toFixed(1)},${lng.toFixed(1)}`;
  const mevcut = ONBELLEK.get(anahtar);
  if (mevcut && Date.now() - mevcut.zaman < TTL_MS) {
    return NextResponse.json({ kaynak: "canli_emsc", depremler: mevcut.depremler });
  }

  const baslangic = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
  const url = `https://www.seismicportal.eu/fdsnws/event/1/query?format=json&minmag=2.5&start=${baslangic}&lat=${lat.toFixed(
    3,
  )}&lon=${lng.toFixed(3)}&maxradius=2.2&limit=8`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const res = await fetch(url, {
      headers: { "User-Agent": "WemaxEmlakYonetimPlatformu/1.0" },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.status === 204) {
      ONBELLEK.set(anahtar, { zaman: Date.now(), depremler: [] });
      return NextResponse.json({ kaynak: "canli_emsc", depremler: [] });
    }
    if (!res.ok) {
      return NextResponse.json({ kaynak: "erisim_yok", depremler: [] });
    }

    const json = (await res.json()) as {
      features?: {
        id: string;
        properties?: {
          mag?: number;
          depth?: number;
          flynn_region?: string;
          time?: string;
          lat?: number;
          lon?: number;
        };
      }[];
    };

    const depremler: YakinDeprem[] = (json.features ?? [])
      .map((f) => {
        const p = f.properties;
        if (!p || p.lat == null || p.lon == null || p.mag == null) return null;
        return {
          id: f.id,
          buyukluk: Number(p.mag.toFixed(1)),
          derinlikKm: Math.round(Math.abs(p.depth ?? 7)),
          yer: p.flynn_region ?? "Türkiye",
          zaman: p.time ?? new Date().toISOString(),
          mesafeKm: haversineKm(lat, lng, p.lat, p.lon),
          lat: p.lat,
          lng: p.lon,
        };
      })
      .filter((x): x is YakinDeprem => x !== null)
      .slice(0, 6);

    ONBELLEK.set(anahtar, { zaman: Date.now(), depremler });
    return NextResponse.json({ kaynak: "canli_emsc", depremler });
  } catch {
    return NextResponse.json({ kaynak: "erisim_yok", depremler: [] });
  }
}
