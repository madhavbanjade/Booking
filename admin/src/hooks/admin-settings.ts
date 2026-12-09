"use client";

import { useQuery } from "@tanstack/react-query";
import type { AdminSettings, WebsiteSnapshot } from "@/src/lib/website";
import { fetchAPI } from "@/src/utils/apiService";

export const ADMIN_SETTINGS_KEY = ["admin-settings"];
export const DEFAULT_ADMIN_SETTINGS: AdminSettings = { logo_url: null, time_zone: "Australia/Melbourne" };
export const DEFAULT_ADMIN_LOGO = "/brand/logo-mark.svg";

/** Admin logo and time zone (stored with the website content, admin-only). Shared by the sidebar, clock and Settings page. */
export function useAdminSettings(): AdminSettings {
  const query = useQuery({
    queryKey: ADMIN_SETTINGS_KEY,
    queryFn: async () => {
      const res = await fetchAPI<WebsiteSnapshot>({ endPoint: "admin/website-content" });
      return res.success && res.data?.content.admin ? res.data.content.admin : DEFAULT_ADMIN_SETTINGS;
    },
    staleTime: 5 * 60_000,
  });
  return query.data ?? DEFAULT_ADMIN_SETTINGS;
}
