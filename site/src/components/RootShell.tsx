import type { ReactNode } from "react";
import type { Locale } from "@/content/types";
import { dirOf, t, localePath } from "@/i18n/dict";
import { fontVars } from "@/app/fonts";
import { profile, SITE_URL } from "@/content/profile";
import SiteChrome from "./SiteChrome";
import "@/styles/globals.css";
import "@/styles/experience.css";

export default function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const d = t(locale);
  const year = new Date().getFullYear();
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: profile.name[locale],
        alternateName: [profile.name.ar === profile.name[locale] ? profile.name.en : profile.name.ar, "PABLO"],
        jobTitle: profile.title[locale],
        image: `${SITE_URL}${profile.photo}`,
        email: `mailto:${profile.contact.email}`,
        address: { "@type": "PostalAddress", addressLocality: locale === "ar" ? "جدة" : "Jeddah", addressCountry: "SA" },
        sameAs: [profile.contact.behance],
        knowsAbout: ["Graphic Design", "Motion Graphics", "E-Commerce Design", "Web Development", "UI/UX"]
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: profile.name[locale], inLanguage: locale, publisher: { "@id": `${SITE_URL}/#person` } }
    ]
  };
  return (
    <html lang={locale} dir={dirOf(locale)} className={fontVars}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </head>
      <body>
        <SiteChrome locale={locale} />
        {children}
        <footer className="site-footer">
          <span>© {year} {profile.name[locale]} — {d.footer.rights}</span>
          <nav aria-label="footer">
            <a href={localePath(locale, "/work/")}>{d.nav.work}</a>
            <a href={localePath(locale, "/recruiter/")}>{d.nav.recruiter}</a>
            <a href={localePath(locale, "/contact/")}>{d.nav.contact}</a>
            <a href={profile.cv} download>{d.nav.cv}</a>
          </nav>
        </footer>
      </body>
    </html>
  );
}
