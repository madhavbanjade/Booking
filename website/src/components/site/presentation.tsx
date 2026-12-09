import { ArrowRight, Check, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/src/components/ui/button";
import type { SectionCopy, SiteIdentity, WebsiteService } from "@/src/lib/website";
import { BookingLink } from "./auth-modal";
import { CurrentYear } from "./current-year";
import { SiteImage } from "./media";
import { PageLoader } from "./page-loader";

export function SiteLoading({ banner = true }: { banner?: boolean }) {
  return <PageLoader banner={banner} />;
}

export function SiteUnavailable() {
  return (
    <div className="site-loading">
      <h1>BuildCo</h1>
      <p>The website is temporarily unavailable. Please try again shortly.</p>
    </div>
  );
}

export function phoneHref(phone: string) {
  return "tel:" + phone.replace(/[^\d+]/g, "");
}

export function SectionHeading({ copy, center = false, split = false }: {
  copy: SectionCopy;
  center?: boolean;
  split?: boolean;
}) {
  return (
    <div className={"site-section-heading" + (center ? " is-centered" : "") + (split ? " is-split" : "")}>
      <div>
        {copy.eyebrow && <p className="site-eyebrow">{copy.eyebrow}</p>}
        <h2>{copy.title}</h2>
        <span className="site-heading-rule" aria-hidden />
      </div>
      {copy.description && <p className="site-description">{copy.description}</p>}
    </div>
  );
}

export function PageBanner({ copy, image, detail = false }: {
  copy: SectionCopy;
  image?: string | null;
  detail?: boolean;
}) {
  image ||= "/images/hero-golden-hour.webp"; // every page hero gets a photo; pages pass their own where it fits
  return (
    <section className={"site-banner" + (image ? " with-photo" : "") + (detail ? " is-detail" : "")}>
      {image && <div className="site-banner-media"><SiteImage alt="" src={image} sizes="100vw" eager /></div>}
      <div className="site-container site-banner-content">
        {copy.eyebrow && <p className="site-eyebrow">{copy.eyebrow}</p>}
        <h1>{copy.title}</h1>
        {copy.description && <p>{copy.description}</p>}
      </div>
    </section>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="site-checklist">
      {items.map((item, index) => <li key={index}><Check size={15} aria-hidden />{item}</li>)}
    </ul>
  );
}

export function BookLink({ children, serviceId, arrow = false }: {
  children: ReactNode;
  serviceId?: number;
  arrow?: boolean;
}) {
  return (
    <Button asChild size="lg">
      <BookingLink href={serviceId ? "/bookings?service=" + serviceId : "/bookings"}>
        {children}{arrow && <ArrowRight aria-hidden />}
      </BookingLink>
    </Button>
  );
}

const footerServices = [
  { label: "New homes", slug: "custom-home-building" },
  { label: "Renovations", slug: "home-renovations" },
  { label: "Roofing", slug: "roofing" },
  { label: "Kitchens & bathrooms", slug: "kitchens-bathrooms" },
];

export function SiteFooter({ identity, services }: { identity: SiteIdentity; services: WebsiteService[] }) {
  const accounts = [
    { label: "Instagram", short: "ig", url: identity.instagram_url },
    { label: "Facebook", short: "f", url: identity.facebook_url },
    { label: "LinkedIn", short: "in", url: identity.linkedin_url },
  ].filter((account) => account.url);

  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="site-footer-grid">
          <div>
            <Link href="/" className="site-brand"><Image src={identity.logo_url || "/brand/favicon.svg"} alt="" width={44} height={44} unoptimized />{identity.name}</Link>
            <p>{identity.tagline}</p>
            {accounts.length > 0 && (
              <div className="site-social-links">
                {accounts.map((account) => <a key={account.label} href={account.url!} aria-label={account.label}>{account.short}</a>)}
              </div>
            )}
          </div>
          <div>
            <h2>Quick links</h2>
            <Link href="/about">About us</Link>
            <Link href="/services">Services</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div>
            <h2>Services</h2>
            {footerServices.map(({ label, slug }) => (
              <Link key={slug} href={services.some((service) => service.slug === slug) ? "/services/" + slug : "/services"}>{label}</Link>
            ))}
          </div>
          <div>
            <h2>Contact</h2>
            <a href={phoneHref(identity.phone)}>{identity.phone}</a>
            <a href={"mailto:" + identity.email}>{identity.email}</a>
            <p>{identity.address}</p>
            <p>{identity.hours}</p>
          </div>
        </div>
        <div className="site-footer-end">
          <span>© <CurrentYear /> {identity.name}</span>
          {identity.legal_line && <span>{identity.legal_line}</span>}
        </div>
      </div>
    </footer>
  );
}

export function PhoneLink({ phone }: { phone: string }) {
  return <a href={phoneHref(phone)} className="site-phone-link"><Phone size={16} aria-hidden />{phone}</a>;
}
