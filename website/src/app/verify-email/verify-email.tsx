"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { fetchAPI } from "@/src/utils/apiService";

type State = { status: "loading" | "done" | "error"; message: string };

export default function VerifyEmail() {
  const token = useSearchParams().get("token");
  const [state, setState] = useState<State>({ status: "loading", message: "Verifying…" });
  const sent = useRef(false); // React dev mode runs effects twice; verify only once

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    if (!token) {
      setState({ status: "error", message: "This link is missing its token." });
      return;
    }
    fetchAPI<{ message: string }>("auth/verify-email", {
      method: "POST",
      data: { token },
    }).then((res) =>
      setState(
        res.success
          ? { status: "done", message: "Your email is verified. You can now book a service." }
          : { status: "error", message: res.error },
      ),
    );
  }, [token]);

  return (
    <div className="space-y-4">
      <p className={state.status === "error" ? "text-red-600" : undefined}>{state.message}</p>
      {state.status === "done" && (
        <Link href="/services" className="inline-block underline">
          Browse services
        </Link>
      )}
    </div>
  );
}
