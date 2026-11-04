// Placeholders shown the moment a tab is tapped, while the server prepares the
// page. They make navigation feel instant and let Next.js prefetch these routes.

const block = "motion-safe:animate-pulse rounded-[22px] bg-sand";

/** Customer app screens (phone width). */
export function PhoneSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-5 pt-1">
      <div className={`${block} h-8 w-2/3`} />
      <div className={`${block} h-40`} />
      <div className="grid grid-cols-2 gap-3">
        <div className={`${block} h-28`} />
        <div className={`${block} h-28`} />
      </div>
      <div className={`${block} h-24`} />
      <div className={`${block} h-24`} />
    </div>
  );
}

/** Staff, admin and doctor screens. */
export function DeskSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <div className={`${block} size-14`} />
        <div className={`${block} h-10 w-72 max-w-full`} />
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3.5">
        <div className={`${block} h-24`} />
        <div className={`${block} h-24`} />
        <div className={`${block} h-24`} />
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,420px),1fr))] gap-4">
        <div className={`${block} h-64`} />
        <div className={`${block} h-64`} />
      </div>
    </div>
  );
}
