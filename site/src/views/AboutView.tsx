import type { Locale } from "@/content/types";
import { t, localePath } from "@/i18n/dict";
import { profile, yearsOfExperience } from "@/content/profile";
import { journey } from "@/content/journey";
import { skillGroups } from "@/content/skills";
import { IconArrow, IconDownload } from "@/components/Icons";

export default function AboutView({ locale }: { locale: Locale }) {
  const d = t(locale);
  return (
    <div className="page">
      <section className="page-head" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,0.7fr)", alignItems: "end", gap: "5vw" }}>
        <div style={{ display: "grid", gap: 18 }}>
          <p className="eyebrow">{profile.alias.en} · {profile.title[locale]}</p>
          <h1 className="display">{d.who.hello}</h1>
          <p className="lead">{d.who.lines.join(" ")}</p>
          <p className="lead" style={{ color: "var(--ink-dim)" }}>{profile.roles[locale]}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a className="btn btn-solid" href={localePath(locale, "/contact/")}>{d.nav.contact} <IconArrow /></a>
            <a className="btn" href={profile.cv} download><IconDownload /> {d.nav.cv}</a>
          </div>
        </div>
        <img src={profile.photo} alt={profile.name[locale]} width={600} height={750} style={{ borderRadius: 18, width: "100%", height: "auto" }} />
      </section>

      <dl className="proj-meta">
        <div><dt>{d.about.facts.location}</dt><dd>{profile.location[locale]}</dd></div>
        <div><dt>{d.about.facts.education}</dt><dd>{profile.education[locale]}</dd></div>
        <div><dt>{d.about.facts.experience}</dt><dd>+{yearsOfExperience()} {d.about.facts.years}</dd></div>
        <div><dt>{d.about.facts.languages}</dt><dd>{profile.languages[locale]}</dd></div>
      </dl>

      <section className="proj-meta" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" }}>
        <h2 className="h2" style={{ gridColumn: "1/-1", fontSize: "var(--t-h3)" }}>{d.journey.title}</h2>
        {journey.map((m) => (
          <div key={m.tag}><dt className="mono ltr" style={{ color: "var(--cyan)" }}>{m.tag}</dt><dd style={{ marginBottom: 6 }}>{m.title[locale]}</dd><p style={{ color: "var(--ink-dim)", fontSize: "var(--t-small)" }}>{m.text[locale]}</p></div>
        ))}
      </section>

      <section className="proj-meta" style={{ marginBottom: "12vh" }}>
        <h2 className="h2" style={{ gridColumn: "1/-1", fontSize: "var(--t-h3)" }}>{d.tools.title}</h2>
        {skillGroups.map((g) => (
          <div key={g.id}>
            <dt>{g.title[locale]}</dt>
            <dd className="rec-tags" style={{ marginTop: 8 }}>{g.tools.map((x) => x.href ? <a key={x.name} href={localePath(locale, x.href)} className="ltr" style={{ padding: "5px 10px", border: "1px solid var(--line-strong)", borderRadius: 99, fontSize: "var(--t-small)", fontWeight: 400 }}>{x.name}</a> : <span key={x.name} className="ltr" style={{ fontWeight: 400 }}>{x.name}</span>)}</dd>
          </div>
        ))}
      </section>
    </div>
  );
}
