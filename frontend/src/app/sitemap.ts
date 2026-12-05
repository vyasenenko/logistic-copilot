import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/constants/site";
import { guides } from "./guides/content";

/** Public, indexable routes only — the app behind AuthGate stays out. */
const PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    ...PUBLIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
      url: absoluteUrl(path),
      lastModified,
      changeFrequency,
      priority,
    })),
    { url: absoluteUrl("/guides") },
    ...guides.map(({ slug }) => ({ url: absoluteUrl(`/guides/${slug}`) })),
  ];
}
