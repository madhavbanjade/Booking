import { Suspense } from "react";
import VerifyEmail from "./verify-email";

export const metadata = { title: "Verify email" };

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-md px-6 py-20">
      <h1 className="mb-6 text-2xl font-semibold">Verify your email</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <VerifyEmail />
      </Suspense>
    </main>
  );
}
