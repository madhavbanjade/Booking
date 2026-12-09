export type SectionCopy = {
  eyebrow: string;
  title: string;
  description: string;
};

export type CopyKey =
  | "home_hero" | "home_services" | "home_about" | "home_difference"
  | "home_work" | "home_process" | "home_faq" | "home_cta"
  | "services" | "service_detail" | "service_booking"
  | "about" | "story" | "values" | "team" | "contact" | "contact_intro";

export type SiteIdentity = {
  name: string;
  initials: string;
  /** Uploaded logo; null shows the built-in BuildCo logo. */
  logo_url: string | null;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  location_caption: string;
  legal_line: string;
  instagram_url: string | null;
  facebook_url: string | null;
  linkedin_url: string | null;
};

export type SiteImages = {
  home_background: string;
  home_foreground: string;
  home_accent: string;
  home_about_accent: string;
  about_background: string;
  about_story: string;
};

export type Metric = { id: string; value: string; label: string };
export type TextCard = { id: string; title: string; description: string };
export type PublicCard = { id: string; visible: boolean };
export type Worker = PublicCard & {
  name: string;
  role: string;
  image: string;
  bio: string;
  linkedin_url: string | null;
  instagram_url: string | null;
};
export type Project = PublicCard & {
  title: string;
  category: string;
  location: string;
  image: string;
};

/** Admin panel only: returned by the admin endpoint, never by the public one. */
export type AdminSettings = { logo_url: string | null; time_zone: string };

export type WebsiteContent = {
  identity: SiteIdentity;
  sections: Record<CopyKey, SectionCopy>;
  images: SiteImages;
  inspection_label: string;
  experience: Metric;
  metrics: Metric[];
  home_checklist: string[];
  service_inclusions: string[];
  differences: TextCard[];
  values: TextCard[];
  process: TextCard[];
  questions: TextCard[];
  team: Worker[];
  projects: Project[];
  filters: { services: string[]; work: string[] };
  admin?: AdminSettings;
};

export type WebsiteSnapshot = { revision: number; content: WebsiteContent };

export type WebsiteService = {
  id: number;
  title: string;
  description: string;
  image_url: string | null;
  is_active: boolean;
  slug: string | null;
  category: string | null;
  detail: string | null;
  featured: boolean;
  featured_order: number | null;
};
