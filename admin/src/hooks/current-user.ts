"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchAPI } from "@/src/utils/apiService";
import { CurrentUser } from "../utils/types";


export function useCurrentUser() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    fetchAPI<CurrentUser>({ endPoint: "auth/me" }).then((res) => {
      if (res.success) setUser(res.data);
      else router.replace("/auth");
    });
  }, [router]);

  async function logout() {
    await fetchAPI({ endPoint: "auth/logout", method: "POST" });
    router.replace("/auth");
    router.refresh();
  }

  return {
    user,
    logout,
    displayName: user?.full_name ?? user?.name ?? "",
  };
}