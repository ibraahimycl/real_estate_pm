import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Marka } from "@/components/Marka";
import { TemaDugmesi } from "@/components/TemaDugmesi";
import { isyeriGetir } from "@/modules/isyeri/queries";

export default async function AuthLayout({ children }: LayoutProps<"/">) {
  const ofis = await isyeriGetir();

  return (
    <div className="flex min-h-dvh flex-col bg-yuzey-alt">
      <header className="h-20 border-b border-cizgi bg-white">
        <div className="mx-auto flex h-full max-w-[1120px] items-center justify-between px-4 sm:px-6">
          <Marka boyut="md" unvan={ofis?.unvan} />
          <div className="flex items-center gap-2">
            <TemaDugmesi boyut="sm" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] font-semibold text-metin hover:bg-yuzey-alt transition-colors"
            >
              <ArrowLeft className="size-4" />
              İlanlara dön
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-[480px] overflow-hidden rounded-2xl border border-cizgi-koyu bg-white shadow-[0_8px_28px_rgba(0,0,0,0.1)]">
          <div className="p-6 sm:p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
