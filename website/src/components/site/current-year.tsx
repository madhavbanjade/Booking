"use client";

// Client component so the server prerender doesn't read the clock (Next.js 16 cache components rule).
export function CurrentYear() {
  return <>{new Date().getFullYear()}</>;
}
