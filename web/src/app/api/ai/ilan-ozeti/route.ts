import { NextRequest, NextResponse } from "next/server";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { ilanOzetiUret } from "@/lib/ai/ilanOzeti";
import type { IlanPublic } from "@/types/database";

export async function POST(req: NextRequest) {
  try {
    const govde = (await req.json()) as { ilanId?: unknown; mod?: unknown };
    const ilanId = typeof govde.ilanId === "string" ? govde.ilanId.trim() : "";
    const mod = govde.mod === "kural" ? "kural" : "ai";

    if (!ilanId || !/^[0-9a-f-]{8,40}$/i.test(ilanId)) {
      return NextResponse.json(
        { hata: "Geçersiz ilan kimliği." },
        { status: 400 },
      );
    }

    const supabase = await sunucuIstemcisi();
    const { data, error } = await supabase
      .from("ilanlar_public")
      .select("*")
      .eq("id", ilanId)
      .single();

    if (error || !data) {
      return NextResponse.json({ hata: "İlan bulunamadı." }, { status: 404 });
    }

    const sonuc = await ilanOzetiUret(data as IlanPublic, mod);
    return NextResponse.json(sonuc);
  } catch {
    return NextResponse.json(
      { hata: "Özet oluşturulurken bir hata oluştu." },
      { status: 500 },
    );
  }
}
