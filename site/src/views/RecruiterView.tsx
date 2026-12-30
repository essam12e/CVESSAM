import type { Locale } from "@/content/types";
import { t, localePath } from "@/i18n/dict";
import { profile, yearsOfExperience, SITE_URL } from "@/content/profile";
import { projects } from "@/content/projects";
import { skillGroups } from "@/content/skills";
import { services } from "@/content/services";
import PrintButton from "@/components/PrintButton";
import { IconDownload } from "@/components/Icons";

/** Recruiter Mode: everything on one calm, printable page. */
export default function RecruiterView({ locale }: { locale: Locale }) {
  const d = t(locale);
  const best = projects.filter((p) => p.featured).concat(projects.filter((p) => !p.featured)).slice(0, 6);
  return (
    <div className="rec">
      <header className="rec-head">
        <img src={profile.photo} alt={profile.name[locale]} />
        <div style={{ display: "grid", gap: 8 }}>
          <p className="eyebrow">{d.recruiter.title}</p>
          <h1 className="display" style={{ fontSize: "var(--t-h2)" }}>{profile.name[locale]}</h1>
          <p>{profile.title[locale]} · {profile.location[locale]}</p>
          <p className="mono ltr" style={{ fontSize: 13, color: "var(--ink-dim)" }}>{profile.contact.email} · {profile.contact.phone} · {SITE_URL.replace("https://", "")}</p>
          <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
            <PrintButton label={d.recruiter.print} />
            <a className="btn" href={profile.cv} download><IconDownload /> {d.nav.cv}</a>
          </div>
        </div>
      </header>
      <section><h2>{locale === "ar" ? "نبذة" : "Summary"}</h2><p>{d.recruiter.summary}</p></section>
      <section>
        <h2>{d.recruiter.experience}</h2>
        <p><strong>{d.recruiter.freelance}</strong></p>
        <p style={{ color: "var(--ink-dim)" }}>{d.recruiter.since} · +{yearsOfExperience()} {d.about.facts.years}</p>
        <p style={{ marginTop: 8 }}>{profile.education[locale]}</p>
      </section>
      <section>
        <h2>{d.nav.services}</h2>
        <div className="rec-tags">{services.map((s) => <span key={s.id}>{s.title[locale]}</span>)}</div>
      </section>
      <section>
        <h2>{d.recruiter.skills}</h2>
        <div className="rec-grid">
          {skillGroups.map((g) => <div key={g.id}><p style={{ fontWeight: 600, marginBottom: 6 }}>{g.title[locale]}</p><div className="rec-tags">{g.tools.map((x) => <span key={x.name} className="ltr">{x.name}</span>)}</div></div>)}
        </div>
      </section>
      <section>
        <h2>{d.recruiter.best}</h2>
        <div className="rec-grid">
          {best.map((p) => (
            <a key={p.slug} href={localePath(locale, `/work/${p.slug}/`)} style={{ display: "grid", gap: 4 }}>
              <strong>{p.title[locale]}</strong>
              <span style={{ fontSize: 13, color: "var(--ink-dim)" }}>{d.kind[p.kind]} · {d.status[p.status]}</span>
              {p.liveUrl && <span className="mono ltr" style={{ fontSize: 12 }}>{p.liveUrl.replace("https://", "")}</span>}
            </a>
          ))}
        </div>
        <p style={{ marginTop: 14 }}><a href={localePath(locale, "/work/")} style={{ textDecoration: "underline" }}>{d.contact.allWork}</a> · <a href={profile.contact.behance} className="ltr" style={{ textDecoration: "underline" }}>Behance</a></p>
      </section>
      <section><h2>{d.about.facts.languages}</h2><p>{profile.languages[locale]}</p></section>
    </div>
  );
}
