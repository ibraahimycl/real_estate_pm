import { NextResponse, type NextRequest } from "next/server";
import { oturumProfili } from "@/lib/auth";
import {
  gorusmeBaslat,
  gorusmeGecmisi,
  mesajiKaydet,
  type SohbetMesaji,
} from "@/lib/ai/gorusme";
import { gorusmeAkisi } from "@/lib/ai/akis";
import { aiKullanilabilir } from "@/lib/ai/openai";
import { GORUSME_MESAJ_SINIRI, gorusmeSiniriAsildi } from "@/lib/ai/limitler";

/**
 * AI danışman görüşme uç noktası — akışlı (streaming).
 *
 * Yanıt, satır başına bir JSON nesnesi olarak akar (NDJSON):
 *   {"tip":"basla","gorusme_id":"..."}
 *   {"tip":"parca","metin":"Çankaya'da "}
 *   {"tip":"parca","metin":"iki ilan var..."}
 *   {"tip":"son","talep_kaydedildi":false,"ai_kullanildi":true}
 *
 * Böylece kullanıcı tüm yanıtın üretilmesini beklemeden yazıyı görmeye
 * başlar. Geçmişin kaynağı daima veri tabanıdır; istemciden gelen metne
 * güvenilmez.
 */
export async function POST(request: NextRequest) {
  let govde: { gorusme_id?: string; mesaj?: string };
  try {
    govde = await request.json();
  } catch {
    return NextResponse.json({ hata: "Geçersiz istek." }, { status: 400 });
  }

  const mesaj = (govde.mesaj ?? "").trim();
  if (!mesaj) {
    return NextResponse.json({ hata: "Mesaj boş olamaz." }, { status: 400 });
  }
  if (mesaj.length > 1000) {
    return NextResponse.json(
      { hata: "Mesaj en fazla 1000 karakter olabilir." },
      { status: 400 },
    );
  }

  const profil = await oturumProfili();
  const gorusmeId = govde.gorusme_id ?? (await gorusmeBaslat(profil?.id ?? null));

  // Tek bir sohbetin sonsuza kadar uzatılmasını engeller (maliyet freni).
  if (govde.gorusme_id && (await gorusmeSiniriAsildi(gorusmeId))) {
    return NextResponse.json({
      gorusme_id: gorusmeId,
      yanit:
        `Bu görüşme ${GORUSME_MESAJ_SINIRI} mesajı aştı. Dilerseniz sayfayı ` +
        "yenileyip yeni bir görüşme başlatabilir ya da ofisimizi arayabilirsiniz.",
      ai_kullanildi: false,
      talep_kaydedildi: false,
      sinir_asildi: true,
    });
  }

  await mesajiKaydet(gorusmeId, "user", mesaj);
  const gecmis: SohbetMesaji[] = await gorusmeGecmisi(gorusmeId);

  const kodlayici = new TextEncoder();
  const satir = (nesne: unknown) =>
    kodlayici.encode(`${JSON.stringify(nesne)}\n`);

  const akis = new ReadableStream({
    async start(kontrol) {
      kontrol.enqueue(satir({ tip: "basla", gorusme_id: gorusmeId }));

      try {
        for await (const olay of gorusmeAkisi(
          gorusmeId,
          gecmis,
          profil?.id ?? null,
        )) {
          if (olay.tip === "parca") {
            kontrol.enqueue(satir({ tip: "parca", metin: olay.metin }));
            continue;
          }

          // Tam yanıt akış bittiğinde kaydedilir; parça parça yazılmaz.
          await mesajiKaydet(gorusmeId, "assistant", olay.tamYanit);
          kontrol.enqueue(
            satir({
              tip: "son",
              ai_kullanildi: olay.aiKullanildi,
              talep_kaydedildi: olay.talepKaydedildi,
            }),
          );
        }
      } catch (hata) {
        const metin =
          hata instanceof Error ? hata.message : "Bilinmeyen bir hata oluştu.";
        kontrol.enqueue(satir({ tip: "hata", hata: `Yanıt üretilemedi: ${metin}` }));
      } finally {
        kontrol.close();
      }
    },
  });

  return new Response(akis, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      // Vercel ve ara vekillerin yanıtı tamponlamasını engeller.
      "X-Accel-Buffering": "no",
    },
  });
}

export async function GET() {
  return NextResponse.json({ ai_aktif: aiKullanilabilir() });
}
