export default function SayfaYukleniyor() {
  return (
    <div role="status" aria-label="Sayfa yükleniyor" className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
      <div className="h-7 w-56 animate-pulse rounded-lg bg-yuzey-alt" />
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-yuzey-alt" />
            <div className="h-5 w-2/5 animate-pulse rounded bg-yuzey-alt" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-yuzey-alt" />
            <div className="h-3.5 w-3/5 animate-pulse rounded bg-yuzey-alt" />
          </div>
        ))}
      </div>
    </div>
  );
}
