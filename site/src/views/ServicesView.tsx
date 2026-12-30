import type { Locale } from "@/content/types";
import { t, localePath } from "@/i18n/dict";
import { services } from "@/content/services";
import { driveThumb } from "@/content/works";
import { profile } from "@/content/profile";
import { IconArrow, IconWhatsapp } from "@/components/Icons";

export default function ServicesView({ locale }: { locale: Locale }) {
  const d = t(locale);
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">{d.nav.services}</p>
        <h1 className="display">{d.services.title}</h1>
      </header>
      <div className="p-grid">
        {services.map((s, i) => {
          const wa = `${profile.contact.whatsapp}?text=${encodeURIComponent(locale === "ar" ? `مرحبًا عصام، أبغى أسأل عن خدمة: ${s.title.ar}` : `Hi Essam, I'd like to ask about: ${s.title.en}`)}`;
          const ex = s.workCategory ? localePath(locale, `/work/?f=${s.workCategory}`) : localePath(locale, `/work/${s.projectSlugs![0]}/`);
          return (
            <article key={s.id} className="p-card">
              <span className="cover landscape" style={{ aspectRatio: "4/3" }}><img src={s.showcaseImage ?? driveThumb(s.showcaseWork!, 700)} alt="" loading="lazy" /></span>
              <span className="row"><h3><span className="mono" style={{ color: "var(--purple)", fontSize: 12, marginInlineEnd: 8 }}>{String(i + 1).padStart(2, "0")}</span>{s.title[locale]}</h3></span>
              <p>{s.line[locale]}</p>
              <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <a className="btn btn-purple" href={wa} target="_blank" rel="noopener"><IconWhatsapp /> {d.services.ask}</a>
                <a className="btn" href={ex}>{d.services.examples} <IconArrow /></a>
              </span>
            </article>
          );
        })}
      </div>
    </div>
  );
}
