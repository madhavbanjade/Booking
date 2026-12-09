import { Suspense } from "react";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { Providers } from "../provider";
import { AppSidebar } from "@/src/components/layout/sidebar";
import { AppHeader } from "@/src/components/layout/header";
import { SidebarInset, SidebarProvider } from "@/src/components/ui/sidebar";
import { PageLoader } from "@/src/components/layout/page-loader";
import { getMe } from "@/src/lib/session";

// Everything here needs a logged-in admin, so it can never be a static shell.
export const instant = false;

// Where logged-out / non-admin users are sent. Your logs showed /auth, so use that.
const LOGIN_PATH = "/auth";

// Server-side guard: checks the user, then renders the page (or redirects).
async function Guard({ children }: { children: ReactNode }) {
  const me = await getMe();
  if (!me || me.role !== "admin") redirect(LOGIN_PATH);
  return <>{children}</>;
}

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: Readonly<DashboardLayoutProps>) {
  return (
    <Providers>
      <SidebarProvider>
        <AppSidebar />

        <SidebarInset className="min-w-0 bg-background">
          <AppHeader />

          <main className="w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {/* The shell above renders instantly; only the page content waits for the auth check. */}
            <Suspense fallback={<PageLoader />}>
              <Guard>{children}</Guard>
            </Suspense>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </Providers>
  );
}