import { Skeleton } from "../ui/skeleton";

const windows = [[295, 255], [323, 255], [295, 289], [323, 289]];

/** The BuildCo mark building itself: trowel rises, roof draws in, windows pop in. CSS only; still under reduced motion. */
export function BuildingMark({ className = "size-14" }: { className?: string }) {
  return (
    <svg viewBox="126 146 334 334" className={`bc-mark text-primary ${className}`} aria-hidden="true">
      <g className="bc-mark-trowel">
        <path fill="currentColor" stroke="currentColor" strokeWidth="22" strokeLinejoin="round" d="M213 247 L145 375 H284 Z" />
        <rect fill="currentColor" x="205" y="386" width="16" height="22" />
        <rect fill="currentColor" x="192" y="405" width="41" height="65" rx="5" />
      </g>
      <path className="bc-mark-roof" pathLength={1} fill="none" stroke="currentColor" strokeWidth="14" strokeLinejoin="round"
        d="M248 185h32v28L320 156 453 335H414V316L320 189 262 271H248Z" />
      {windows.map(([x, y], i) => (
        <rect key={i} className="bc-mark-window" x={x} y={y} width="24" height="26" style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </svg>
  );
}

/** Loading state for an admin page: the building mark, a progress bar and a skeleton shaped like a dashboard page. */
export function PageLoader({ label = "Getting things ready…", compact = false }: { label?: string; compact?: boolean }) {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <div className="flex items-center gap-4">
        <BuildingMark />
        <div className="min-w-0 flex-1 space-y-2">
          <p className="font-heading text-lg font-semibold">{label}</p>
          <div className="relative h-1 w-full max-w-64 overflow-hidden rounded-full bg-muted">
            <span className="bc-bar absolute inset-y-0 left-0 w-2/5 rounded-full bg-secondary" />
          </div>
        </div>
      </div>
      {!compact && (
        <div aria-hidden="true" className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-4 rounded-xl border bg-card p-4">
                <div className="flex items-center gap-3"><Skeleton className="size-10 rounded-full" /><Skeleton className="h-4 w-24" /></div>
                <Skeleton className="h-8 w-14" />
              </div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="space-y-4 rounded-xl border bg-card p-5 lg:col-span-2">
              <Skeleton className="h-5 w-48" />
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
            <div className="space-y-4 rounded-xl border bg-card p-5">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="mx-auto size-36 rounded-full" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
