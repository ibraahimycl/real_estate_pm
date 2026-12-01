import { EmlakIsareti } from "@/components/EmlakIsareti";

export function FotografYok() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 bg-yuzey-alt p-4 text-center text-sm text-metin-silik">
      <EmlakIsareti className="size-10 text-marka-600" />
      <span>Fotoğraf eklenmemiş</span>
    </div>
  );
}
