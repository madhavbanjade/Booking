import { Suspense } from "react";
import ResetPasswordForm from "./reset-password-form";

export const metadata = { title: "Reset password" };

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-md px-6 py-20">
      <h1 className="mb-6 text-2xl font-semibold">Choose a new password</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
