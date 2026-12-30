import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/profile";
import { projects } from "@/content/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/work/", "/about/", "/services/", "/recruiter/", "/contact/", ...projects.map((p) => `/work/${p.slug}/`)];
  return paths.map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: p === "/work/" ? "weekly" : "monthly",
    priority: p === "/" ? 1 : p === "/work/" ? 0.9 : 0.7,
    alternates: { languages: { ar: `${SITE_URL}${p}`, en: `${SITE_URL}/en${p}` } }
  }));
}
