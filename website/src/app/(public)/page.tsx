import {
  ArrowDown, ArrowRight, BadgeCheck, CalendarCheck, ChevronDown, CircleDollarSign,
  Handshake, House, ShieldCheck, Sparkles, Star, Timer,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/src/components/ui/button";
import { ServiceCards } from "@/src/components/site/cards";
import { ProjectGallery } from "@/src/components/site/collections";
import { SiteImage } from "@/src/components/site/media";
import { Suspense } from "react";
import { BookLink, CheckList, phoneHref, SectionHeading, SiteLoading, SiteUnavailable } from "@/src/components/site/presentation";
import { getWebsiteContent, getWebsiteServices } from "@/src/lib/website";

const metricIcons = [House, Star, ShieldCheck];
const differenceIcons = [Sparkles, Timer, CircleDollarSign, Handshake];

export default function HomePage() {
  return (
    <Suspense fallback={<SiteLoading />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const [website, catalog] = await Promise.all([getWebsiteContent(), getWebsiteServices()]);
  if (!website.success) return <SiteUnavailable />;

  const { sections: copy, identity, images, filters, experience } = website.data;
  const services = catalog.data ?? [];
  const featured = services.filter((service) => service.featured)
    .sort((first, second) => (first.featured_order ?? 10000) - (second.featured_order ?? 10000));

  return (
    <>
      <section className="site-home-hero">
        <div className="site-home-background">
          <SiteImage src={images.home_background} alt="" sizes="100vw" eager />
        </div>
        <div className="site-container site-home-grid">
          <div className="site-home-copy">
            {copy.home_hero.eyebrow && (
              <span className="site-hero-badge"><BadgeCheck size={13} aria-hidden />{copy.home_hero.eyebrow}</span>
            )}
            <h1>{copy.home_hero.title}</h1>
            <p>{copy.home_hero.description}</p>
            <div className="site-home-actions">
              <BookLink arrow>Book a service</BookLink>
              <Button asChild variant="outline" size="lg"><a href="#projects">View our work</a></Button>
            </div>
            {/* Owner-entered figures only (admin: Website > Homepage figures); none ship by default. */}
            {website.data.metrics.length > 0 && <dl className="site-home-metrics">
              {website.data.metrics.map(({ id, label, value }, index) => {
                const Icon = metricIcons[index % metricIcons.length];
                return (
                  <div key={id}>
                    <Icon size={21} aria-hidden />
                    <div><dt>{value}</dt><dd>{label}</dd></div>
                  </div>
                );
              })}
            </dl>}
          </div>
          <div className="site-home-photos">
            <div className="site-home-photo site-home-photo-front">
              <SiteImage src={images.home_foreground} alt="BuildCo crew on site" sizes="275px" eager />
            </div>
            <div className="site-home-photo site-home-photo-back">
              <SiteImage src={images.home_accent} alt="Timber framing" sizes="235px" eager />
            </div>
            <span className="site-inspection"><CalendarCheck size={14} aria-hidden />{website.data.inspection_label}</span>
          </div>
        </div>
        <a className="site-scroll-link" href="#expertise">Scroll <ArrowDown size={13} aria-hidden /></a>
      </section>

      <section className="site-section" id="expertise">
        <div className="site-container">
          <SectionHeading copy={copy.home_services} split />
          {catalog.success ? <ServiceCards services={(featured.length ? featured : services).slice(0, 6)} /> : (
            <p className="site-empty">The service list is temporarily unavailable.</p>
          )}
          <div className="site-section-action">
            <Button asChild variant="primary"><Link href="/services">See all services <ArrowRight aria-hidden /></Link></Button>
          </div>
        </div>
      </section>

      <section className="site-section site-tone-mist">
        <div className="site-container site-home-about">
          <div className="site-about-collage">
            <div className="site-about-collage-back"><SiteImage src={images.about_story} alt="Timber framing" sizes="(max-width: 750px) 85vw, 510px" /></div>
            <div className="site-about-collage-front"><SiteImage src={images.home_about_accent} alt="A completed home" sizes="270px" /></div>
            <div className="site-experience"><strong>{experience.value}</strong><span>{experience.label}</span></div>
          </div>
          <div>
            <SectionHeading copy={copy.home_about} />
            <CheckList items={website.data.home_checklist} />
            <Button asChild variant="primary"><Link href="/about">Read our story <ArrowRight aria-hidden /></Link></Button>
          </div>
        </div>
      </section>

      <section className="site-section site-tone-navy">
        <div className="site-container">
          <SectionHeading copy={copy.home_difference} center />
          <div className="site-difference-grid">
            {website.data.differences.map((item, index) => {
              const Icon = differenceIcons[index % differenceIcons.length];
              return (
                <article className="site-difference-card" key={item.id}>
                  <span className="site-feature-icon"><Icon size={23} aria-hidden /></span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="site-section" id="projects">
        <div className="site-container">
          <SectionHeading copy={copy.home_work} center />
          <ProjectGallery projects={website.data.projects} labels={filters.work} />
        </div>
      </section>

      <section className="site-section site-tone-warm">
        <div className="site-container">
          <SectionHeading copy={copy.home_process} center />
          <ol className="site-process">
            {website.data.process.map((item, index) => (
              <li key={item.id}>
                <span aria-hidden>{index + 1}</span><h3>{item.title}</h3><p>{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="site-section site-tone-mist">
        <div className="site-container site-faq">
          <div>
            <SectionHeading copy={copy.home_faq} />
            <Link href="/contact" className="site-text-link">Ask us a question <ArrowRight size={15} aria-hidden /></Link>
          </div>
          <div className="site-questions">
            {website.data.questions.map((item, index) => (
              <details name="buildco-questions" key={item.id} open={index === 0}>
                <summary>{item.title}<ChevronDown size={16} aria-hidden /></summary>
                <p>{item.description}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container site-home-cta">
          <SectionHeading copy={copy.home_cta} />
          <div className="site-home-actions">
            <BookLink arrow>Book a service</BookLink>
            <Button asChild variant="outline" size="lg"><a href={phoneHref(identity.phone)}>Call {identity.phone}</a></Button>
          </div>
        </div>
      </section>
    </>
  );
}
