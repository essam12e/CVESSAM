import type { Locale } from "@/content/types";
import { t, localePath } from "@/i18n/dict";
import { projects } from "@/content/projects";
import { IconArrow, IconExternal } from "@/components/Icons";

export default function ProjectView({ locale, slug }: { locale: Locale; slug: string }) {
  const d = t(locale);
  const i = projects.findIndex((p) => p.slug === slug);
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const similar = projects.filter((x) => x.kind === p.kind && x.slug !== p.slug).slice(0, 3);
  const caseStudy = (["challenge", "solution", "results"] as const).filter((k) => p[k]);

  return (
    <article style={{ ["--accent" as string]: p.accent }}>
      <header className="proj-hero" style={{ ["--pbg" as string]: p.background, ["--vt" as string]: `p-${p.slug}` }}>
        <div className={`media ${p.coverRatio}`}><img src={p.cover} alt={p.title[locale]} /></div>
        <div className="info">
          <a className="eyebrow" href={localePath(locale, "/work/?f=projects")}>← {d.project.back}</a>
          <h1 className="display" style={{ fontSize: "var(--t-h1)" }}>{p.title[locale]}</h1>
          <p className="lead">{p.summary[locale]}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {p.liveUrl && <a className="btn btn-solid" href={p.liveUrl} target="_blank" rel="noopener">{d.project.visit} <IconExternal /></a>}
            {p.githubUrl && <a className="btn" href={p.githubUrl} target="_blank" rel="noopener">GitHub <IconExternal /></a>}
          </div>
        </div>
      </header>

      <dl className="proj-meta">
        <div><dt>{d.project.type}</dt><dd>{d.kind[p.kind]}</dd></div>
        <div><dt>{d.project.status}</dt><dd><span className="status" data-s={p.status}>{d.status[p.status]}</span></dd></div>
        {p.role && <div><dt>{d.project.role}</dt><dd>{p.role[locale]}</dd></div>}
        {p.technologies?.length ? <div><dt>{d.project.tech}</dt><dd className="ltr">{p.technologies.join(" · ")}</dd></div> : null}
      </dl>

      {caseStudy.length > 0 && (
        <section className="proj-meta" style={{ gridTemplateColumns: "1fr" }}>
          {caseStudy.map((k) => <div key={k}><h2 className="h2" style={{ fontSize: "var(--t-h3)" }}>{d.project[k]}</h2><p className="lead">{p[k]![locale]}</p></div>)}
        </section>
      )}

      {similar.length > 0 && (
        <section style={{ marginTop: "4vh" }}>
          <h2 className="eyebrow" style={{ width: "var(--wrap)", margin: "0 auto 14px" }}>{d.project.similar}</h2>
          <div className="p-grid">
            {similar.map((s) => (
              <a key={s.slug} className="p-card" href={localePath(locale, `/work/${s.slug}/`)} style={{ ["--pbg" as string]: s.background }}>
                <span className={`cover ${s.coverRatio}`}><img src={s.cover} alt="" loading="lazy" /></span>
                <span className="row"><h3>{s.title[locale]}</h3><span className="status" data-s={s.status}>{d.status[s.status]}</span></span>
              </a>
            ))}
          </div>
        </section>
      )}

      <a className="proj-next" href={localePath(locale, `/work/${next.slug}/`)} style={{ ["--accent" as string]: next.accent }}>
        <span className="eyebrow">{d.project.next}</span>
        <span className="display" style={{ display: "flex", alignItems: "center", gap: 20 }}>{next.title[locale]} <IconArrow /></span>
      </a>
    </article>
  );
}
