import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FileText, ShieldCheck } from "lucide-react";
import { HUKUKI_BELGELER, hukukiBelgeBul } from "@/lib/hukukiMetinler";

export async function generateMetadata({
  params,
}: PageProps<"/hukuki/[belge]">): Promise<Metadata> {
  const { belge } = await params;
  const kayit = hukukiBelgeBul(belge);
  return { title: kayit?.kisaBaslik ?? "Hukuki Belge" };
}

export default async function HukukiBelgeSayfasi({
  params,
}: PageProps<"/hukuki/[belge]">) {
  const { belge } = await params;
  const kayit = hukukiBelgeBul(belge);
  if (!kayit) notFound();

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] items-start">
        <aside className="rounded-2xl border border-cizgi-koyu bg-white p-3">
          <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-[0.05em] text-metin-silik">
            Hukuki Metinler &amp; KVKK
          </p>
          <nav className="space-y-1">
            {HUKUKI_BELGELER.map((b) => {
              const aktif = b.slug === kayit.slug;
              return (
                <Link
                  key={b.slug}
                  href={`/hukuki/${b.slug}`}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors ${
                    aktif
                      ? "bg-marka-50 font-semibold text-marka-600"
                      : "text-metin-ikincil hover:bg-yuzey-alt hover:text-metin"
                  }`}
                >
                  <FileText className="size-4 shrink-0" />
                  <span className="truncate">{b.kisaBaslik}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <article className="rounded-2xl border border-cizgi-koyu bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-marka-50 border border-marka-100 px-3 py-0.5 text-[11.5px] font-semibold text-marka-600">
              <ShieldCheck className="size-3.5" />
              {kayit.kategori}
            </span>
            <span className="rakam rounded-full bg-yuzey-alt px-2.5 py-0.5 text-[11.5px] font-semibold text-metin-silik">
              Sürüm: {kayit.surum}
            </span>
          </div>

          <h1 className="font-display text-[24px] sm:text-[28px] font-extrabold tracking-[-0.02em] text-metin">
            {kayit.baslik}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-metin-ikincil">
            {kayit.ozet}
          </p>

          <div className="mt-7 space-y-6 border-t border-cizgi pt-6">
            {kayit.bolumler.map((bolum) => (
              <section key={bolum.baslik}>
                <h2 className="font-display text-[17px] font-bold text-metin">
                  {bolum.baslik}
                </h2>
                <div className="mt-2 space-y-2.5 text-[14.5px] leading-[1.7] text-metin-ikincil">
                  {bolum.paragraflar.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
