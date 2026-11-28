import "server-only";
import { DEFAULT_PAGE_SIZE } from "./booking-url";
import { AppointmentFilters, AppointmentPage, AppointmentStats, AppointmentStatus, PaymentStatus, Service } from "../utils/types";
import { fetchAPI } from "../utils/apiService";
import { cookies } from "next/headers";


const STATUSES: AppointmentStatus[] = ["pending", "approved", "rejected", "completed"];
const PAYMENTS: PaymentStatus[] = ["unpaid", "paid"];
const PAGE_SIZES = [10, 20, 50];

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Never trust the URL: anyone can type ?page=-5&status=hacked.
export function parseFilters(sp: RawParams): AppointmentFilters {
  const service = Number(first(sp.service));
  const page = Number(first(sp.page));
  const size = Number(first(sp.size));
  return {
    status: STATUSES.find((s) => s === first(sp.status)),
    payment: PAYMENTS.find((p) => p === first(sp.payment)),
    service: Number.isInteger(service) && service > 0 ? service : undefined,
    search: first(sp.search)?.trim().slice(0, 100) || undefined,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZES.includes(size) ? size : DEFAULT_PAGE_SIZE,
  };
}

async function authHeaders(){
  return {Cookie: (await cookies()). toString()}
}

export async function getBookings(f: AppointmentFilters) {
  const qs = new URLSearchParams({ page: String(f.page), page_size: String(f.pageSize) });
  if (f.status) qs.set("status", f.status);
  if (f.payment) qs.set("payment_status", f.payment);
  if (f.service) qs.set("service_id", String(f.service));
  if (f.search) qs.set("search", f.search);
  return fetchAPI<AppointmentPage>({ endPoint: `admin/appointments?${qs}`,
     headers: await authHeaders()
     });
}

export async function getBooking(id: number) {
  return fetchAPI<import("../utils/types").Appointment>({
    endPoint: "admin/appointments",
    id,
    headers: await authHeaders(),
  });
}

export const getStats = async () => fetchAPI<AppointmentStats>({ endPoint: "admin/appointments/stats",
   headers: await authHeaders() 
  });
export const getAdminServices = async () => fetchAPI<Service[]>({ endPoint: "admin/services", headers: await authHeaders() });
