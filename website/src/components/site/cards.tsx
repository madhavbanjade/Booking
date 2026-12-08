import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Review, WebsiteService, Worker } from "@/src/lib/website";
import { SiteImage } from "./media";

export function ServiceCards({ services, badges = false }: { services: WebsiteService[]; badges?: boolean }) {
  if (!services.length) return <p className="site-empty">No services are available in this category.</p>;

  return (
    <div className="site-service-grid">
      {services.map((service) => (
        <article className="site-card site-service-card" key={service.id}>
          <div className="site-service-picture">
            <SiteImage src={service.image_url} alt="" sizes="(max-width: 580px) 100vw, (max-width: 900px) 50vw, 400px" />
            {badges && service.category && <span className="site-service-tag">{service.category}</span>}
          </div>
          <div className="site-service-copy">
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            <Link className="site-text-link" href={"/services/" + (service.slug || service.id)}>
              Learn more <span className="sr-only">about {service.title}</span><ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export function TeamCards({ people, showDetails = false }: { people: Worker[]; showDetails?: boolean }) {
  return (
    <div className="site-team-grid">
      {people.map((person) => {
        const hasSocialLinks = Boolean(person.linkedin_url || person.instagram_url);
        const hasDetails = showDetails && Boolean(person.bio || hasSocialLinks);

        return (
          <article className="site-team-card" key={person.id}>
            <div className="site-team-photo" tabIndex={hasDetails ? 0 : undefined}>
              <SiteImage src={person.image} alt={person.name} sizes="(max-width: 580px) 50vw, (max-width: 850px) 33vw, 300px" />
              {hasDetails && (
                <div className="site-team-overlay">
                  {person.bio && <p>{person.bio}</p>}
                  {hasSocialLinks && (
                    <div className="site-social-links">
                      {person.linkedin_url && <a href={person.linkedin_url} aria-label={person.name + " on LinkedIn"}>in</a>}
                      {person.instagram_url && <a href={person.instagram_url} aria-label={person.name + " on Instagram"}>ig</a>}
                    </div>
                  )}
                </div>
              )}
            </div>
            <h3>{person.name}</h3>
            <p>{person.role}</p>
          </article>
        );
      })}
    </div>
  );
}

export function Stars({ rating }: { rating: number }) {
  return <span className="site-stars" role="img" aria-label={rating + " out of 5 stars"}>{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>;
}

export function ReviewCard({ review }: { review: Review }) {
  const initials = review.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("");

  return (
    <article className="site-card site-review-card">
      <span className="site-quote-mark" aria-hidden>❞</span>
      <Stars rating={review.rating} />
      <blockquote>“{review.quote}”</blockquote>
      <div className="site-review-person">
        <span aria-hidden>{initials}</span>
        <div><h3>{review.name}</h3><p>{review.location} · {review.service}</p></div>
      </div>
    </article>
  );
}
