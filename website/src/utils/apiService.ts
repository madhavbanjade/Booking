// Small client for the FastAPI backend. Set NEXT_PUBLIC_API_URL in .env.local for production.
// Server code calls the API directly (API_URL); the browser may use the same-origin /api proxy (NEXT_PUBLIC_API_URL=/api).
export const API_BASE = (
  (typeof window === "undefined" ? process.env.API_URL : undefined)
  ?? process.env.NEXT_PUBLIC_API_URL
  ?? "http://localhost:8000"
).replace(/\/+$/, "");

export type APIResponse<T> =
  | { success: true; data: T; error: null }
  | { success: false; data: null; error: string; status?: number };

type Method = "GET" | "POST" | "PATCH" | "DELETE";

// Turns FastAPI errors ({ detail: "..." } or 422 [{ msg }, ...]) into one readable message.
function readError(body: unknown, fallback: string): string {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => (typeof d?.msg === "string" ? d.msg : "Invalid request."))
      .join(", ");
  }
  return fallback;
}

export async function fetchAPI<T = unknown>(
  endPoint: string,
  options: { method?: Method; data?: unknown } = {},
): Promise<APIResponse<T>> {
  const { method = "GET", data } = options;
  try {
    const res = await fetch(`${API_BASE}/${endPoint.replace(/^\//, "")}`, {
      method,
      credentials: "include", // send/receive the login cookie
      headers: data !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: data !== undefined ? JSON.stringify(data) : undefined,
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      return { success: false, data: null, error: readError(body, "Something went wrong."), status: res.status };
    }
    return { success: true, data: body as T, error: null };
  } catch {
    return { success: false, data: null, error: "Failed to connect to the server." };
  }
}
