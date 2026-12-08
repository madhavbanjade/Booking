import { ReviewDirectory } from "@/src/components/site/collections";
import { Suspense } from "react";
import { PageBanner, SiteLoading, SiteUnavailable } from "@/src/components/site/presentation";
import { getWebsiteContent } from "@/src/lib/website";

export const metadata = { title: "Reviews" };

export default function ReviewsPage() {
  return (
    <Suspense fallback={<SiteLoading />}>
      <ReviewsContent />
    </Suspense>
  );
}

async function ReviewsContent() {
  const website = await getWebsiteContent();
  if (!website.success) return <SiteUnavailable />;

  return (
    <>
      <PageBanner copy={website.data.sections.reviews} />
      <section className="site-section site-tone-mist" aria-label="Client reviews">
        <div className="site-container">
          <ReviewDirectory reviews={website.data.reviews} ratings={website.data.ratings} labels={website.data.filters.reviews} />
        </div>
      </section>
    </>
  );
}
