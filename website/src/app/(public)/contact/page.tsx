import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/src/components/site/contact-form";
import { Suspense } from "react";
import { PageBanner, phoneHref, SectionHeading, SiteLoading, SiteUnavailable } from "@/src/components/site/presentation";
import { getWebsiteContent } from "@/src/lib/website";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <Suspense fallback={<SiteLoading />}>
      <ContactContent />
    </Suspense>
  );
}

async function ContactContent() {
  const website = await getWebsiteContent();
  if (!website.success) return <SiteUnavailable />;

  const { identity, sections: copy } = website.data;
  const details = [
    { Icon: Phone, title: "Call us", value: identity.phone, href: phoneHref(identity.phone) },
    { Icon: Mail, title: "Email", value: identity.email, href: "mailto:" + identity.email },
    { Icon: MapPin, title: "Visit", value: identity.address },
    { Icon: Clock3, title: "Hours", value: identity.hours },
  ];

  return (
    <>
      <PageBanner copy={copy.contact} image="/images/home-exterior.webp" />
      <section className="site-section">
        <div className="site-container site-contact-grid">
          <div>
            <SectionHeading copy={copy.contact_intro} />
            <dl className="site-contact-details">
              {details.map(({ Icon, title, value, href }) => (
                <div key={title}>
                  <span><Icon size={20} aria-hidden /></span>
                  <div><dt>{title}</dt><dd>{href ? <a href={href}>{value}</a> : value}</dd></div>
                </div>
              ))}
            </dl>
          </div>
          <ContactForm />
        </div>
      </section>
      <section className="site-location" aria-label="Office location">{identity.location_caption}</section>
    </>
  );
}
