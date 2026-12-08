import { Compass, Handshake, ShieldCheck } from "lucide-react";
import { TeamCards } from "@/src/components/site/cards";
import { SiteImage } from "@/src/components/site/media";
import { Suspense } from "react";
import { PageBanner, SectionHeading, SiteLoading, SiteUnavailable } from "@/src/components/site/presentation";
import { getWebsiteContent } from "@/src/lib/website";

export const metadata = { title: "About" };
const valueIcons = [Compass, ShieldCheck, Handshake];

export default function AboutPage() {
  return (
    <Suspense fallback={<SiteLoading />}>
      <AboutContent />
    </Suspense>
  );
}

async function AboutContent() {
  const website = await getWebsiteContent();
  if (!website.success) return <SiteUnavailable />;
  const { sections: copy, images, values, team, credentials } = website.data;

  return (
    <>
      <PageBanner copy={copy.about} image={images.about_background} />
      <section className="site-section">
        <div className="site-container site-about-story">
          <SectionHeading copy={copy.story} />
          <div className="site-story-photo">
            <SiteImage src={images.about_story} alt="Timber framing" sizes="(max-width: 740px) 100vw, 610px" />
          </div>
        </div>
      </section>
      <section className="site-section site-tone-mist">
        <div className="site-container">
          <SectionHeading copy={copy.values} center />
          <div className="site-values-grid">
            {values.map((value, index) => {
              const Icon = valueIcons[index % valueIcons.length];
              return (
                <article className="site-card site-value-card" key={value.id}>
                  <span className="site-feature-icon"><Icon size={23} aria-hidden /></span>
                  <h3>{value.title}</h3><p>{value.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section className="site-section" id="team">
        <div className="site-container">
          <SectionHeading copy={copy.team} center />
          <TeamCards people={team} />
        </div>
      </section>
      {credentials.length > 0 && (
        <section className="site-credentials site-tone-navy" aria-label="Credentials">
          <div className="site-container">
            {credentials.map((credential, index) => <span key={index}>{credential}</span>)}
          </div>
        </section>
      )}
    </>
  );
}
