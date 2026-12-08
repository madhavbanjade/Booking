"use client";

import { Maximize2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Project, Ratings, Review, WebsiteService } from "@/src/lib/website";
import { ReviewCard, ServiceCards, Stars } from "./cards";
import { SiteImage } from "./media";

function Filters({ allLabel, labels, value, onChange }: {
  allLabel: string;
  labels: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="site-filters" aria-label="Filter by category" role="group">
      {["", ...new Set(labels)].map((label) => (
        <button key={label} type="button" aria-pressed={value === label} onClick={() => onChange(label)}>
          {label || allLabel}
        </button>
      ))}
    </div>
  );
}

export function ServiceCatalog({ services, labels }: { services: WebsiteService[]; labels: string[] }) {
  const [category, setCategory] = useState("");
  const visible = category ? services.filter((service) => service.category === category) : services;

  return (
    <>
      <Filters allLabel="All services" labels={labels} value={category} onChange={setCategory} />
      <ServiceCards services={visible} badges />
    </>
  );
}

export function ProjectGallery({ projects, labels }: { projects: Project[]; labels: string[] }) {
  const [category, setCategory] = useState("");
  const [active, setActive] = useState<Project | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const visible = category ? projects.filter((project) => project.category === category) : projects;

  useEffect(() => {
    if (active && modal.current && !modal.current.open) modal.current.showModal();
  }, [active]);

  return (
    <>
      <Filters allLabel="All" labels={labels} value={category} onChange={setCategory} />
      {visible.length ? (
        <div className="site-work-grid">
          {visible.map((project) => (
            <button className="site-work-tile" type="button" key={project.id} onClick={() => setActive(project)}>
              <SiteImage src={project.image} alt="" sizes="(max-width: 640px) 100vw, (max-width: 1100px) 60vw, 800px" />
              <span className="site-work-caption">
                <span>{project.category}</span><strong>{project.title}</strong><small>{project.location}</small>
              </span>
              <Maximize2 className="site-work-expand" size={18} aria-hidden />
            </button>
          ))}
        </div>
      ) : <p className="site-empty">No projects are in this category.</p>}
      <dialog
        className="site-work-dialog"
        ref={modal}
        aria-labelledby="site-work-dialog-title"
        onClose={() => setActive(null)}
        onClick={(event) => {
          if (event.currentTarget === event.target) modal.current?.close();
        }}
      >
        {active && (
          <div className="site-work-dialog-content">
            <div className="site-work-dialog-image">
              <SiteImage alt={active.title} src={active.image} sizes="(max-width: 960px) 94vw, 940px" eager />
              <button type="button" aria-label="Close project" onClick={() => modal.current?.close()}><X size={24} /></button>
            </div>
            <div className="site-work-dialog-caption">
              <p className="site-eyebrow">{active.category}</p>
              <h2 id="site-work-dialog-title">{active.title}</h2>
              <p>{active.location}</p>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

export function ReviewDirectory({ reviews, ratings, labels }: {
  reviews: Review[];
  ratings: Ratings;
  labels: string[];
}) {
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(6);
  const visible = category ? reviews.filter((review) => review.category === category) : reviews;

  return (
    <>
      <div className="site-review-summary">
        <div className="site-rating-summary">
          <strong>{ratings.average.toFixed(1)}</strong>
          <div><Stars rating={Math.round(ratings.average)} /><p>{ratings.caption}</p></div>
        </div>
        <Filters
          allLabel="All services"
          labels={labels}
          value={category}
          onChange={(choice) => {
            setCategory(choice);
            setLimit(6);
          }}
        />
      </div>
      {visible.length ? (
        <div className="site-review-grid">
          {visible.slice(0, limit).map((review) => <ReviewCard key={review.id} review={review} />)}
        </div>
      ) : <p className="site-empty">No reviews are in this category.</p>}
      {visible.length > limit && (
        <div className="site-section-action">
          <button className="site-button site-button-plain" type="button" onClick={() => setLimit(limit + 6)}>Load more reviews</button>
        </div>
      )}
    </>
  );
}
