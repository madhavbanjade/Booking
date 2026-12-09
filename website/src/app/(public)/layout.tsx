import { Suspense } from "react";
import type { ReactNode } from "react";
import { AuthModal } from "@/src/components/site/auth-modal";
import { SiteHeader } from "@/src/components/site/header";
import { VerifyGate } from "@/src/components/site/verify-gate";
import { SiteFooter, SiteLoading } from "@/src/components/site/presentation";
import { getWebsiteContent, getWebsiteServices } from "@/src/lib/website";
import "./site.css";

async function PublicSite({ children }: { children: ReactNode }) {
  const [website, services] = await Promise.all([getWebsiteContent(), getWebsiteServices()]);
  const identity = website.data?.identity;

  return (
    <>
      <a href="#site-main" className="site-skip-link">Skip to content</a>
      {identity && <SiteHeader identity={identity} />}
      <main id="site-main">{children}</main>
      {identity && <SiteFooter identity={identity} services={services.data ?? []} />}
      {identity && <AuthModal identity={identity} />}
      <VerifyGate />
    </>
  );
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="buildco-site">
      <Suspense fallback={<SiteLoading />}>
        <PublicSite>{children}</PublicSite>
      </Suspense>
    </div>
  );
}
