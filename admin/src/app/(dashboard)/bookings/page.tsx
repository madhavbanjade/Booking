import { BookingsTable } from "@/src/components/layout/DataTable";
import { Card, CardContent } from "@/src/components/ui/card";
import { Skeleton } from "@/src/components/ui/skeleton";
import { getAdminServices, getBooking, getBookings, getStats, parseFilters } from "@/src/lib/booking";
import { buildQuery } from "@/src/lib/booking-url";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AlertTriangle, RefreshCw } from "lucide-react";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function BookingsContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const rawDetail = Array.isArray(params.detail) ? params.detail[0] : params.detail;
  const detailId = rawDetail ? Number(rawDetail) : undefined;
  if (rawDetail && (!Number.isInteger(detailId) || !detailId || detailId < 1)) notFound();

  const [bookings, stats, services, detail] = await Promise.all([
    getBookings(filters),
    getStats(),
    getAdminServices(),
    detailId ? getBooking(detailId) : Promise.resolve(null),
  ]);

  if (!bookings.data || !stats.data || !services.data) {
    return (
      <Card className="border-0 shadow-none">
        <CardContent className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
          <span className="mb-4 flex size-16 items-center justify-center rounded-full bg-destructive-soft text-destructive ring-8 ring-destructive-soft"><AlertTriangle className="size-6" /></span>
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">We couldn’t load your bookings right now. Please try again in a moment.</p>
          <a href={`/bookings${buildQuery(filters)}`} className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            <RefreshCw className="size-4" />Try again
          </a>
          <p className="mt-5 text-xs text-muted-foreground">If the problem continues, refresh the page or contact your system administrator.</p>
        </CardContent>
      </Card>
    );
  }

  const pageCount = Math.max(1, Math.ceil(bookings.data.total / filters.pageSize));
  if (filters.page > pageCount) redirect(`/bookings${buildQuery(filters, { page: pageCount })}`);

  if (detailId && !detail?.data) notFound();

  return <BookingsTable data={bookings.data} stats={stats.data} services={services.data} filters={filters} selectedBooking={detail?.data ?? undefined} />;
}

function TableSkeleton() {
  return (
    <div className="animate-in fade-in-0 duration-300 space-y-5" aria-label="Loading bookings" aria-busy="true">
      <div className="flex h-11 items-center gap-6 overflow-hidden border-b">
        {["w-20", "w-24", "w-24", "w-24", "w-28"].map((width, index) => (
          <div key={index} className="flex shrink-0 items-center gap-2 pb-3">
            <Skeleton className={`h-4 ${width}`} />
            <Skeleton className="size-5 rounded-full" />
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
        <div className="grid gap-3 border-b p-4 md:grid-cols-[minmax(240px,1fr)_150px_190px_auto] md:items-center">
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-9 w-28 justify-self-end rounded-md" />
        </div>

        <div className="grid h-11 grid-cols-[minmax(200px,1.5fr)_minmax(120px,1fr)_minmax(140px,1fr)_100px_100px_150px_110px] items-center gap-4 border-b bg-muted/30 px-4">
          {["w-20", "w-16", "w-24", "w-14", "w-16", "w-24", "w-16"].map((width, index) => <Skeleton key={index} className={`h-3 ${width}`} />)}
        </div>

        <div className="divide-y">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="grid h-[68px] grid-cols-[minmax(200px,1.5fr)_minmax(120px,1fr)_minmax(140px,1fr)_100px_100px_150px_110px] items-center gap-4 px-4">
              <div className="flex min-w-0 items-center gap-3">
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <div className="space-y-2"><Skeleton className="h-3.5 w-28" /><Skeleton className="h-3 w-36" /></div>
              </div>
              <Skeleton className="h-3.5 w-28" />
              <div className="space-y-2"><Skeleton className="h-3.5 w-24" /><Skeleton className="h-3 w-14" /></div>
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-3.5 w-24" />
              <div className="flex justify-center gap-2"><Skeleton className="h-9 w-16 rounded-xl" /><Skeleton className="size-9 rounded-md" /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function BookingsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Bookings</h1>
        <p className="text-sm text-muted-foreground">Review incoming requests and keep every job up to date.</p>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <BookingsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
