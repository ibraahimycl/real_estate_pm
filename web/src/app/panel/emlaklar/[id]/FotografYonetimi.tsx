"use client";

import Image from "next/image";
import { useActionState, useRef } from "react";
import {
  fotografSil,
  fotografYukle,
  kapakYap,
} from "@/modules/emlak/actions";
import { BOS_SONUC } from "@/modules/ortak/sonuc";
import { Buton } from "@/components/ui/Buton";
import { Uyari } from "@/components/ui/Uyari";
import { Rozet } from "@/components/ui/Rozet";
import { tekFotoCoz } from "@/lib/fotograf";
import type { EmlakFotografi, EmlakTuru } from "@/types/database";

export function FotografYonetimi({
  emlakId,
  emlakTuru = "daire",
  fotograflar,
}: {
  emlakId: string;
  emlakTuru?: EmlakTuru;
  fotograflar: EmlakFotografi[];
}) {
  const [durum, eylem, yukleniyor] = useActionState(fotografYukle, BOS_SONUC);
  const formRef = useRef<HTMLFormElement>(null);
  const dosyaRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-4">
      {durum.mesaj && (
        <Uyari tur={durum.basarili ? "basari" : "hata"}>{durum.mesaj}</Uyari>
      )}

      {fotograflar.length === 0 ? (
        <p className="text-[13.5px] text-metin-ikincil">
          Bu ilan için henüz fotoğraf yüklenmemiş.
        </p>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {fotograflar.map((f, idx) => (
            <li
              key={f.id}
              className="group relative aspect-4/3 rounded-xl overflow-hidden border border-cizgi bg-yuzey-alt"
            >
              <Image
                src={tekFotoCoz(f.url, emlakId, emlakTuru, idx)}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, 200px"
                className="object-cover"
                unoptimized
              />
              {f.kapak && (
                <span className="absolute top-1.5 left-1.5">
                  <Rozet ton="marka">Kapak</Rozet>
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex gap-1 p-1.5 bg-gradient-to-t from-black/75 to-transparent opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                {!f.kapak && (
                  <form action={kapakYap}>
                    <input type="hidden" name="foto_id" value={f.id} />
                    <input type="hidden" name="emlak_id" value={emlakId} />
                    <button
                      type="submit"
                      className="rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-metin hover:bg-white cursor-pointer"
                    >
                      Kapak yap
                    </button>
                  </form>
                )}
                <form action={fotografSil} className="ml-auto">
                  <input type="hidden" name="foto_id" value={f.id} />
                  <input type="hidden" name="emlak_id" value={emlakId} />
                  <button
                    type="submit"
                    className="rounded-md bg-hata-500 px-2 py-1 text-[11px] font-semibold text-white hover:bg-hata-600 cursor-pointer"
                  >
                    Sil
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form ref={formRef} action={eylem} className="pt-1">
        <input type="hidden" name="emlak_id" value={emlakId} />
        <input
          ref={dosyaRef}
          id="dosya"
          name="dosya"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={(e) => {
            if (e.currentTarget.files?.length) {
              formRef.current?.requestSubmit();
            }
          }}
        />
        <Buton
          type="button"
          gorunum="ikincil"
          disabled={yukleniyor}
          onClick={() => {
            if (dosyaRef.current) {
              dosyaRef.current.value = "";
              dosyaRef.current.click();
            }
          }}
        >
          {yukleniyor ? "Yükleniyor…" : "Fotoğraf Ekle"}
        </Buton>
      </form>
      <p className="text-[12px] text-metin-silik">
        JPEG, PNG, WebP veya AVIF · en fazla 5 MB. Seçilen fotoğraf otomatik
        yüklenir; ilk fotoğraf kapak olur.
      </p>
    </div>
  );
}
