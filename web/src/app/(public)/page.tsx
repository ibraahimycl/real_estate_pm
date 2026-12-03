import {
  aramayiLogla,
  ilanlariAra,
  konumSecenekleri,
  populerSehirleriGetir,
} from "@/modules/arama/queries";
import {
  filtreDolu,
  filtreParametreleri,
  filtreyiOku,
} from "@/modules/arama/schema";
import { oturumProfili } from "@/lib/auth";
import { sunucuIstemcisi } from "@/lib/supabase/server";
import { VitrinDeneyimi } from "@/components/ilan/VitrinDeneyimi";
import { Sayfalama } from "@/components/ui/Sayfalama";
import { Uyari } from "@/components/ui/Uyari";

export default async function AnaSayfa({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const filtre = filtreyiOku(sp);
  const aramaYapildi = filtreDolu(filtre);

  const [sonuc, konumlar, profil, populerSehirler] = await Promise.all([
    ilanlariAra(filtre),
    konumSecenekleri(),
    oturumProfili(),
    !aramaYapildi ? populerSehirleriGetir(5) : Promise.resolve([]),
  ]);

  if (aramaYapildi && !sonuc.hata) {
    await aramayiLogla(filtre, sonuc.toplam, profil?.id ?? null);
  }

  let favoriIdler: string[] = [];
  if (profil) {
    const supabase = await sunucuIstemcisi();
    const { data: favs } = await supabase
      .from("favoriler")
      .select("emlak_id")
      .eq("profil_id", profil.id);
    favoriIdler = ((favs ?? []) as { emlak_id: string }[]).map((f) => f.emlak_id);
  }

  const sorgu = filtreParametreleri(sp).toString();
  const ciktiYolu = sorgu ? `/cikti?${sorgu}` : "/cikti";

  if (sonuc.hata === "baglanti") {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <Uyari tur="hata" baslik="İlanlar yüklenemedi">
          Sayfayı yenileyip tekrar deneyin. Filtreleriniz korunur.
        </Uyari>
      </div>
    );
  }

  return (
    <VitrinDeneyimi
      ilanlar={sonuc.ilanlar}
      toplam={sonuc.toplam}
      filtre={filtre}
      aramaYapildi={aramaYapildi}
      iller={konumlar.iller}
      ilceler={konumlar.ilceler}
      populerSehirler={populerSehirler}
      favoriIdler={favoriIdler}
      ciktiYolu={ciktiYolu}
      sayfalama={
        <Sayfalama
          sayfa={sonuc.sayfa}
          sayfaSayisi={sonuc.sayfaSayisi}
          temelYol="/"
          parametreler={sp}
        />
      }
    />
  );
}
