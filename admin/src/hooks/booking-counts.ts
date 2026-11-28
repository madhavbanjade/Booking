"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { fetchAPI } from "@/src/utils/apiService";

type Paginated = { items: unknown[]; page: number; page_size: number; total: number };

export function useNavCounts() {
  const pathname = usePathname();
  const [counts, setCounts] = useState<Record<string, number>>({});

  const refreshCounts = useCallback(() => {
    fetchAPI<Paginated>({ endPoint: "admin/appointments?status=pending" }).then((res) => {
      if (res.success && res.data) setCounts({ bookings: res.data.total });
    });
  }, []);

  useEffect(() => {
    refreshCounts();
    window.addEventListener("booking-updated", refreshCounts);
    return () => window.removeEventListener("booking-updated", refreshCounts);
  }, [pathname, refreshCounts]);

  return counts;
}
