import { cache } from "react";
import type { WebsiteContent, WebsiteService } from "../../../shared/website";
import { fetchAPI } from "@/src/utils/apiService";

export type {
  Metric, Project, SectionCopy, SiteIdentity, TextCard,
  WebsiteContent, WebsiteService, Worker,
} from "../../../shared/website";

export const getWebsiteContent = cache(() => fetchAPI<WebsiteContent>("website/content"));
export const getWebsiteServices = cache(() => fetchAPI<WebsiteService[]>("website/services"));
