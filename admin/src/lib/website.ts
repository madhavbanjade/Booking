export type {
  AdminSettings, CopyKey, Metric, Project, SectionCopy, SiteIdentity, SiteImages,
  TextCard, WebsiteContent, WebsiteService, WebsiteSnapshot, Worker,
} from "../../../shared/website";

export const WEBSITE_URL = (process.env.NEXT_PUBLIC_WEBSITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export function websiteImagePreview(value: string | null): string | undefined {
  const image = value?.trim();
  if (image?.startsWith("/images/")) return WEBSITE_URL + image;
  if (image && /^(https?:\/\/|blob:)/i.test(image)) return image;
  return undefined;
}
