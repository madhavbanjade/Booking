export type {
  CopyKey, Metric, Milestone, Project, Ratings, Review, SectionCopy, SiteIdentity, SiteImages,
  TextCard, WebsiteContent, WebsiteService, WebsiteSnapshot, Worker,
} from "../../../shared/website";

const website = (process.env.NEXT_PUBLIC_WEBSITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export function websiteImagePreview(value: string | null): string | undefined {
  const image = value?.trim();
  if (image?.startsWith("/images/")) return website + image;
  if (image && /^(https?:\/\/|blob:)/i.test(image)) return image;
  return undefined;
}
