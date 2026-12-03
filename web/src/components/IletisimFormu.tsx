"use client";

import { useActionState, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { iletisimMesajiGonder } from "@/modules/posta/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { Alan, Girdi, MetinAlani, Secim } from "@/components/ui/Alanlar";
import { GonderButonu } from "@/components/ui/GonderButonu";
import { Uyari } from "@/components/ui/Uyari";

export type IletisimIlanSecenegi = {
  id: string;
  ilan_no: number;
  baslik: string;
};

export function IletisimFormu({
  baslangicAdSoyad = "",
  baslangicEposta = "",
  varsayilanEmlakId = "",
  ilanlar = [],
}: {
  baslangicAdSoyad?: string;
  baslangicEposta?: string;
  varsayilanEmlakId?: string;
  ilanlar?: IletisimIlanSecenegi[];
}) {
  const [durum, eylem] = useActionState(iletisimMesajiGonder, BOS_SONUC);
  const [adSoyad, setAdSoyad] = useState(baslangicAdSoyad);
  const [eposta, setEposta] = useState(baslangicEposta);
  const [konu, setKonu] = useState("");
  const [emlakId, setEmlakId] = useState(varsayilanEmlakId);
  const [icerik, setIcerik] = useState("");

  // Gönderim başarıyla tamamlandığı anda alanlar temizlenir. Efekt yerine
  // render sırasında ayarlamak React'in önerdiği kalıptır: fazladan render
  // turu olmaz ve kullanıcı dolu formu bir kare boyunca görmez.
  const [oncekiBasari, setOncekiBasari] = useState(durum.basarili);
  if (oncekiBasari !== durum.basarili) {
    setOncekiBasari(durum.basarili);
    if (durum.basarili) {
      setKonu("");
      setIcerik("");
      if (!varsayilanEmlakId) setEmlakId("");
    }
  }

  const h = durum.alanHatalari;

  return (
    <form action={eylem} className="space-y-4">
      {durum.mesaj && (
        <Uyari tur={durum.basarili ? "basari" : "hata"}>{durum.mesaj}</Uyari>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Alan etiket="Ad Soyad" htmlFor="iletisim_ad_soyad" zorunlu hata={h?.ad_soyad}>
          <Girdi
            id="iletisim_ad_soyad"
            name="ad_soyad"
            placeholder="Adınız ve soyadınız"
            value={adSoyad}
            onChange={(e) => setAdSoyad(e.target.value)}
            hatali={Boolean(h?.ad_soyad)}
            required
          />
        </Alan>

        <Alan etiket="E-posta" htmlFor="iletisim_eposta" zorunlu hata={h?.eposta}>
          <Girdi
            id="iletisim_eposta"
            name="eposta"
            type="email"
            placeholder="ornek@eposta.com"
            value={eposta}
            onChange={(e) => setEposta(e.target.value)}
            hatali={Boolean(h?.eposta)}
            required
          />
        </Alan>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Alan etiket="Konu (isteğe bağlı)" htmlFor="iletisim_konu" hata={h?.konu}>
          <Girdi
            id="iletisim_konu"
            name="konu"
            placeholder="Örn. İlan hakkında soru, görüş veya öneri"
            value={konu}
            onChange={(e) => setKonu(e.target.value)}
            hatali={Boolean(h?.konu)}
          />
        </Alan>

        {ilanlar.length > 0 && (
          <Alan etiket="İlgili İlan (isteğe bağlı)" htmlFor="iletisim_emlak_id">
            <Secim
              id="iletisim_emlak_id"
              name="emlak_id"
              value={emlakId}
              onChange={(e) => setEmlakId(e.target.value)}
            >
              <option value="">Genel / İlan seçilmedi</option>
              {ilanlar.map((i) => (
                <option key={i.id} value={i.id}>
                  #{i.ilan_no} — {i.baslik}
                </option>
              ))}
            </Secim>
          </Alan>
        )}
      </div>

      <Alan etiket="Mesajınız" htmlFor="iletisim_icerik" zorunlu hata={h?.icerik}>
        <MetinAlani
          id="iletisim_icerik"
          name="icerik"
          rows={4}
          placeholder="Sorunuzu, görüşünüzü veya teklifinizi yazabilirsiniz..."
          value={icerik}
          onChange={(e) => setIcerik(e.target.value)}
          hatali={Boolean(h?.icerik)}
          required
        />
      </Alan>

      <div className="flex justify-end">
        <GonderButonu bekleyenMetin="Gönderiliyor…">
          <span>Mesajı Gönder</span>
          <ArrowUpRight className="size-4" />
        </GonderButonu>
      </div>
    </form>
  );
}
