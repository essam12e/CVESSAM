import type { Locale } from "@/content/types";
import { t, localePath } from "@/i18n/dict";
import { profile, AVAILABLE_FOR_WORK } from "@/content/profile";
import CopyEmail from "@/components/CopyEmail";
import { IconArrow, IconDownload, IconMail, IconWhatsapp } from "@/components/Icons";

export default function ContactView({ locale }: { locale: Locale }) {
  const d = t(locale);
  return (
    <div className="page" style={{ display: "grid", alignContent: "center", paddingBottom: "12vh" }}>
      <header className="page-head" style={{ justifyItems: "start" }}>
        {AVAILABLE_FOR_WORK && <span className="chip"><i className="dot" />{d.contact.available}</span>}
        <h1 className="display" style={{ display: "grid" }}><span>{d.contact.q}</span><span className="accent">{d.contact.a}</span></h1>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
          <a className="btn btn-purple" href={profile.contact.whatsapp} target="_blank" rel="noopener"><IconWhatsapp /> {d.contact.whatsapp}</a>
          <a className="btn" href={`mailto:${profile.contact.email}`}><IconMail /> {d.contact.email}</a>
          <CopyEmail email={profile.contact.email} label={d.contact.copy} done={d.contact.copied} />
          <a className="btn" href={profile.contact.behance} target="_blank" rel="noopener">{d.contact.behance}</a>
          <a className="btn" href={profile.cv} download><IconDownload /> {d.nav.cv}</a>
          <a className="btn btn-ghost" href={localePath(locale, "/work/")}>{d.contact.allWork} <IconArrow /></a>
        </div>
        <p className="mono ltr" style={{ color: "var(--ink-dim)", marginTop: 20 }}>{profile.contact.email} · {profile.contact.phone}</p>
        <p style={{ color: "var(--ink-dim)" }}>{profile.location[locale]}</p>
      </header>
    </div>
  );
}
