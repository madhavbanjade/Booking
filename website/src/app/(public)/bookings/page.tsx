import { Suspense } from "react";
import { BookingPortal } from "@/src/components/site/booking-portal";
import { PageBanner, SiteLoading } from "@/src/components/site/presentation";
import { getWebsiteServices } from "@/src/lib/website";

export const metadata = { title: "Book a service" };

const banner = {
  eyebrow: "Bookings",
  title: "Book a service",
  description: "Sign in or create an account, then choose a service and a preferred date and time. We confirm every request by email.",
};

export default function BookingsPage() {
  return (
    <>
      <PageBanner copy={banner} image="/images/crew-on-site.webp" />
      <section className="site-section">
        <div className="site-container">
          <Suspense fallback={<SiteLoading banner={false} />}>
            <BookingContent />
          </Suspense>
        </div>
      </section>
    </>
  );
}

async function BookingContent() {
  const services = await getWebsiteServices();
  return <BookingPortal services={(services.data ?? []).filter((s) => s.is_active)} />;
}
