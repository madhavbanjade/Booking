import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookLink, CheckList, PageBanner, PhoneLink, SectionHeading, SiteLoading, SiteUnavailable } from "@/src/components/site/presentation";
import { getWebsiteContent } from "@/src/lib/website";
import type { WebsiteService } from "@/src/lib/website";
import { fetchAPI } from "@/src/utils/apiService";

type ServicePageProps = { params: Promise<{ key: string }> };

export default function ServicePage({ params }: ServicePageProps) {
  return (
    <Suspense fallback={<SiteLoading />}>
      <ServiceContent params={params} />
    </Suspense>
  );
}

async function ServiceContent({ params }: ServicePageProps) {
  const { key } = await params;
  const [website, service] = await Promise.all([
    getWebsiteContent(),
    fetchAPI<WebsiteService>("website/services/" + encodeURIComponent(key)),
  ]);
  if (!website.success) return <SiteUnavailable />;
  if (!service.success) {
    if (service.status === 404) notFound();
    return <p className="site-loading" role="status">This service is temporarily unavailable.</p>;
  }

  const { sections: copy, identity, service_inclusions } = website.data;
  return (
    <>
      <PageBanner
        copy={{ eyebrow: service.data.category ?? copy.services.eyebrow, title: service.data.title, description: service.data.description }}
        image={service.data.image_url}
        detail
      />
      <section className="site-section">
        <div className="site-container site-service-detail">
          <div>
            <SectionHeading copy={{ ...copy.service_detail, description: service.data.detail ?? service.data.description }} />
            {service_inclusions.length > 0 && <><h3>What’s included</h3><CheckList items={service_inclusions} /></>}
          </div>
          <aside className="site-booking-box">
            <p className="site-eyebrow">{copy.service_booking.eyebrow}</p>
            <h2>{copy.service_booking.title}</h2>
            <p>{copy.service_booking.description}</p>
            <BookLink serviceId={service.data.id}>Book {service.data.title}</BookLink>
            <PhoneLink phone={identity.phone} />
          </aside>
        </div>
      </section>
    </>
  );
}
