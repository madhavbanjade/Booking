import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { User } from "../utils/types";

// Base URL of FastAPI. Put API_URL=http://localhost:8000 in .env.local (no NEXT_PUBLIC_ needed).
const API_URL = process.env.API_URL ?? "http://localhost:8000";
const ME_ENDPOINT = "/auth/me"; // change if your route is different, e.g. "/users/me"
const ACCESS_COOKIE = "access_token"; // only used for the optional Bearer header

/**
 * Returns the logged-in user, or null.
 *
 * This version does NOT use fetchAPI. It calls FastAPI directly and forwards
 * the browser's cookies itself, so we know exactly what is being sent.
 * cache() = one FastAPI call per request, even if layout + page + actions all call getMe().
 */
export const getMe = cache(async (): Promise<User | null> => {
  const jar = await cookies();
  const cookieHeader = jar.toString(); // "a=1; b=2" - every cookie the browser sent
  if (!cookieHeader) return null; // anonymous visitor: skip the network call

  const token = jar.get(ACCESS_COOKIE)?.value;

  try {
    const res = await fetch(`${API_URL}${ME_ENDPOINT}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Cookie: cookieHeader, // works if FastAPI reads request.cookies
        ...(token && { Authorization: `Bearer ${token}` }), // works if FastAPI reads the Authorization header
      },
      cache: "no-store", // never cache per-user data
    });

    if (!res.ok) {
      console.log("getMe failed:", res.status, await res.text());
      return null;
    }

    const json = await res.json();
    // FastAPI may return the user directly OR wrapped as { success, data }
    const user = (json?.data ?? json) as User | null;
    return user && typeof user.id === "number" ? user : null;
  } catch (err) {
    console.log("getMe error:", err);
    return null;
  }
});