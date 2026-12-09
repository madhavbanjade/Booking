import { ServiceCatalog } from "@/src/components/site/collections";
import { Suspense } from "react";
import { PageBanner, SiteLoading, SiteUnavailable } from "@/src/components/site/presentation";
import { getWebsiteContent, getWebsiteServices } from "@/src/lib/website";

export const metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <Suspense fallback={<SiteLoading />}>
      <ServicesContent />
    </Suspense>
  );
}

async function ServicesContent() {
  const [website, catalog] = await Promise.all([getWebsiteContent(), getWebsiteServices()]);
  if (!website.success) return <SiteUnavailable />;

  return (
    <>
      <PageBanner copy={website.data.sections.services} image="/images/project-extension.webp" />
      <section className="site-section" aria-label="Services">
        <div className="site-container">
          {catalog.success ? <ServiceCatalog services={catalog.data} labels={website.data.filters.services} /> : (
            <p className="site-empty">The service list is temporarily unavailable.</p>
          )}
        </div>
      </section>
    </>
  );
}
