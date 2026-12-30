import type { Metadata } from "next";
import type { Locale } from "@/content/types";
import { SITE_URL, profile } from "@/content/profile";
import { localePath } from "@/i18n/dict";

/** Per-page metadata with canonical + hreflang alternates. `path` is locale-less, e.g. "/work/". */
export function pageMeta(locale: Locale, path: string, title: string, description: string, image = "/brand/og-image.jpg"): Metadata {
  const url = `${SITE_URL}${localePath(locale, path)}`;
  const full = path === "/" ? title : `${title} — ${profile.name[locale]}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: full,
    description,
    alternates: {
      canonical: url,
      languages: { ar: `${SITE_URL}${localePath("ar", path)}`, en: `${SITE_URL}${localePath("en", path)}`, "x-default": `${SITE_URL}${localePath("ar", path)}` }
    },
    openGraph: { type: "website", url, title: full, description, siteName: profile.name[locale], locale: locale === "ar" ? "ar_SA" : "en_US", images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: full, description, images: [image] },
    icons: { icon: "/brand/icon-192.png", apple: "/brand/apple-touch-icon.png" },
    other: { "theme-color": "#08090b" }
  };
}
