import { AppointmentFilters } from "../utils/types";

export const DEFAULT_PAGE_SIZE = 10;

export function buildQuery(f: AppointmentFilters, overrides: Partial<AppointmentFilters> = {}): string {
  const m = { ...f, ...overrides };
  const p = new URLSearchParams();
  if (m.status) p.set("status", m.status);
  if (m.payment) p.set("payment", m.payment);
  if (m.service) p.set("service", String(m.service));
  if (m.search) p.set("search", m.search);
  if (m.page > 1) p.set("page", String(m.page));
  if (m.pageSize !== DEFAULT_PAGE_SIZE) p.set("size", String(m.pageSize));
  const s = p.toString();
  return s ? `?${s}` : "";
}