"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { Locale, Work } from "@/content/types";
import { t, localePath } from "@/i18n/dict";
import { profile, AVAILABLE_FOR_WORK } from "@/content/profile";
import { works, showreelIds, driveThumb, workById } from "@/content/works";
import { projects, labProjects, stores } from "@/content/projects";
import { services } from "@/content/services";
import { skillGroups } from "@/content/skills";
import { journey } from "@/content/journey";
import { chapters } from "./chapters";
import { sound } from "@/audio/manager";
import { detectQuality, type Quality } from "@/animations/tokens";
import Player from "@/components/Player";
import { IconArrow, IconCopy, IconDownload, IconMail, IconPlay, IconWhatsapp } from "@/components/Icons";
import { runChoreography } from "./choreography";

/** Split text into words wrapped for mask reveals. Words, never letters: Arabic stays joined. */
function Words({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}><span className="w" aria-hidden><span>{w}</span></span>{" "}</Fragment>
      ))}
    </span>
  );
}

const CODE_SNIPPET = `// the line you just watched, as it lives in this site
export function morph(from: Shape, to: Shape, t: number) {
  geometry.aFrom.copy(shapes[from]);
  geometry.aTo.copy(shapes[to]);
  material.uniforms.uMix.value = ease(t);
}`;

export default function Experience({ locale }: { locale: Locale }) {
  const d = t(locale);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [quality, setQuality] = useState<Quality>("medium");
  const [progress, setProgress] = useState(0);
  const [phrase, setPhrase] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [codeTab, setCodeTab] = useState<"design" | "code" | "live">("design");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [service, setService] = useState(0);
  const [copied, setCopied] = useState(false);
  const [player, setPlayer] = useState<{ list: Work[]; i: number } | null>(null);
  const [swatch, setSwatch] = useState("#8257ff");

  const reel = useMemo(() => showreelIds.map((id) => workById(id)!).filter(Boolean), []);
  const motionWorks = useMemo(() => works.filter((w) => w.category === "motion"), []);
  const futureWorks = useMemo(() => works.filter((w) => w.category !== "video").slice(0, 18), []);
  const designWork = works.find((w) => w.category === "design")!;

  // quality + choreography
  useEffect(() => {
    const q = detectQuality();
    setQuality(q);
    document.documentElement.dataset.quality = q;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    runChoreography({
      root: root.current!,
      canvas: canvas.current!,
      quality: q,
      locale,
      onProgress: (p) => { setProgress(p); setPhrase(p < 0.3 ? 0 : p < 0.65 ? 1 : p < 0.95 ? 2 : 3); },
      onLoaded: () => setLoaded(true)
    }).then((c) => { if (cancelled) c(); else cleanup = c; });
    return () => { cancelled = true; cleanup?.(); };
  }, [locale]);

  const startExperience = (withSound: boolean) => {
    sound.setEnabled(withSound);
    if (withSound) { sound.play("rise"); setTimeout(() => sound.play("impact"), 1100); }
    window.dispatchEvent(new CustomEvent("eh:enter", { detail: { withSound } }));
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText(profile.contact.email).then(() => { setCopied(true); sound.play("snap"); setTimeout(() => setCopied(false), 1800); });
  };

  const setQ = (q: Quality) => {
    try { localStorage.setItem("eh-quality", q); } catch { /* ignore */ }
    location.reload();
  };

  const store = stores[0];
  const svc = services[service];
  const svcWa = `${profile.contact.whatsapp}?text=${encodeURIComponent(locale === "ar" ? `مرحبًا عصام، أبغى أسأل عن خدمة: ${svc.title.ar}` : `Hi Essam, I'd like to ask about: ${svc.title.en}`)}`;

  return (
    <div ref={root} className="xp" data-loaded={loaded}>
      <canvas ref={canvas} className="xp-canvas" aria-hidden />

      {/* 01 — Preloader */}
      <div className="preloader" aria-live="polite" aria-busy={!loaded}>
        <svg className="pre-mark" viewBox="0 0 200 200" aria-hidden>
          <circle className="pre-ring" cx="100" cy="100" r="70" />
          <path className="pre-path" d="M100 30 L100 170 M30 100 L170 100" />
          <path className="pre-path" d="M50.5 50.5 A70 70 0 0 1 149.5 50.5" />
          <path className="pre-path" d="M60 140 L100 100 L140 140" />
          <circle className="pre-dot" cx="100" cy="100" r="4" />
        </svg>
        <p className="pre-count mono ltr"><span>{String(Math.round(progress * 100)).padStart(2, "0")}</span>%</p>
        <p className="pre-phrase">{d.preloader[phrase]}</p>
      </div>

      {/* HUD */}
      <div className="hud" aria-hidden>
        <span className="hud-n mono">00</span>
        <span className="hud-title" />
        <span className="hud-bar"><i /></span>
      </div>
      <a className="skip-xp btn btn-ghost" href={localePath(locale, "/work/")}>{d.gate.direct} <IconArrow /></a>

      <main id="main">
        {/* 02 — Enter */}
        <section className="scene s-enter" id="intro" aria-labelledby="enter-title">
          <div className="enter-inner" id="enter">
            <h1 id="enter-title" className="display enter-title">
              <span className="line"><Words text={d.gate.line1} /></span>
              <span className="line accent-line"><Words text={d.gate.line2} /></span>
            </h1>
            <div className="enter-actions">
              <button className="btn btn-solid" type="button" onClick={() => startExperience(true)} data-cursor="explore" data-cursor-label="♪">{d.gate.withSound}</button>
              <button className="btn" type="button" onClick={() => startExperience(false)}>{d.gate.noSound}</button>
              <a className="btn btn-ghost" href={localePath(locale, "/work/")}>{d.gate.direct} <IconArrow /></a>
            </div>
            <p className="enter-meta eyebrow">ESSAM HAMOOD — THE CREATIVE JOURNEY · {locale === "ar" ? "من الخيال إلى الواقع" : "From Imagination to Reality"}</p>
          </div>
          <div className="scroll-cue" aria-hidden><span /></div>
        </section>

        {/* 03 — Who */}
        <section className="scene s-who" id="who" aria-labelledby="who-title">
          <div className="who-stage">
            <p className="who-name-ar display" aria-hidden>{profile.name.ar}</p>
            <div className="who-photo" data-cursor="hover">
              <img src={profile.photoCutout} alt={locale === "ar" ? "صورة عصام حمود" : "Portrait of Essam Hamood"} width={900} height={1300} />
              <span className="who-light" />
            </div>
            <p className="who-name-en display ltr" aria-hidden>ESSAM<br />HAMOOD</p>
            <svg className="who-guides" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden>
              <path d="M0 150 H1000 M0 450 H1000 M250 0 V600 M750 0 V600" />
              <circle cx="250" cy="150" r="5" /><circle cx="750" cy="450" r="5" />
            </svg>
          </div>
          <div className="who-copy">
            <h2 id="who-title" className="h2"><span className="line"><Words text={d.who.hello} /></span></h2>
            <p className="who-lines">
              {d.who.lines.map((l, i) => <span className="line" key={i}><Words text={l} /></span>)}
            </p>
            <p className="eyebrow who-meta">{d.who.based}<br />{d.who.fields}</p>
            {AVAILABLE_FOR_WORK && <span className="chip"><i className="dot" />{d.contact.available}</span>}
          </div>
        </section>

        {/* 04 — First pixel */}
        <section className="scene s-pixel" id="pixel" aria-label={chapters[2].title[locale]}>
          <div className="pixel-pin">
            <div className="pixel-square" aria-hidden />
            <div className="pixel-art" aria-hidden>
              <img className="px-low" src={driveThumb(designWork.id, 24)} alt="" />
              <img className="px-high" src={driveThumb(designWork.id, 1000)} alt="" loading="lazy" />
              <div className="px-grid" />
            </div>
            <div className="pixel-copy">
              <p className="px-line display px-word"><Words text={d.pixel.lines[0]} /></p>
              <div className="px-trio">
                {d.pixel.lines.slice(1, 4).map((l, i) => <p key={i} className="px-line display px-word"><Words text={l} /></p>)}
              </div>
              <p className="px-line h2"><Words text={d.pixel.lines[4]} /></p>
            </div>
            <p className="pixel-coords mono ltr" aria-hidden>X 0420 · Y 0310 · 1px</p>
          </div>
        </section>

        {/* 05 — Design universe */}
        <section className="scene s-design" id="design" aria-label={chapters[3].title[locale]}>
          <div className="design-pin">
            <div className="design-copy">
              <p className="eyebrow">05 — DESIGN UNIVERSE</p>
              {d.design.lines.map((l, i) => <p key={i} className={`dz-line ${i === 0 ? "h2" : "lead"}`}><Words text={l} /></p>)}
              <div className="dz-tools">
                <span className="eyebrow">{d.design.tryColor}</span>
                <div className="swatches" role="radiogroup" aria-label={d.design.tryColor}>
                  {["#8257ff", "#4dc9ff", "#ff6b4a", "#16a34a", "#101114"].map((c) => (
                    <button key={c} type="button" role="radio" aria-checked={swatch === c} aria-label={c} style={{ background: c }}
                      onClick={() => { setSwatch(c); sound.play("click"); }} />
                  ))}
                </div>
                <span className="eyebrow">{d.design.dragPoint}</span>
              </div>
            </div>
            <div className="artboard-wrap">
              <div className="artboard" style={{ ["--sw" as string]: swatch }}>
                <div className="ab-layer ab-bg" data-name={d.design.layers[0]} />
                <div className="ab-layer ab-img" data-name={d.design.layers[1]}><img src={driveThumb(designWork.id, 900)} alt="" loading="lazy" /></div>
                <div className="ab-layer ab-light" data-name={d.design.layers[2]} />
                <div className="ab-layer ab-color" data-name={d.design.layers[3]} />
                <div className="ab-layer ab-type" data-name={d.design.layers[4]}><span className="display">{locale === "ar" ? "فكرة" : "Idea"}</span><small className="mono ltr">Alexandria 800 · 120/1.1</small></div>
                <div className="ab-layer ab-details" data-name={d.design.layers[5]}>
                  <svg className="bezier" viewBox="0 0 400 500" aria-label={d.design.dragPoint}>
                    <path className="bz-guide" d="" />
                    <path className="bz-path" d="M40 400 C 120 120, 280 120, 360 400" />
                    <line className="bz-handle h1" x1="40" y1="400" x2="120" y2="120" />
                    <line className="bz-handle h2" x1="360" y1="400" x2="280" y2="120" />
                    <circle className="bz-anchor" cx="40" cy="400" r="7" />
                    <circle className="bz-anchor" cx="360" cy="400" r="7" />
                    <circle className="bz-ctrl c1" cx="120" cy="120" r="9" tabIndex={0} role="slider" aria-label={d.design.dragPoint} aria-valuenow={120} data-cursor="drag" data-cursor-label="drag" />
                    <circle className="bz-ctrl c2" cx="280" cy="120" r="9" tabIndex={0} role="slider" aria-label={d.design.dragPoint} aria-valuenow={280} data-cursor="drag" data-cursor-label="drag" />
                  </svg>
                  <span className="ab-guide v" /><span className="ab-guide h" />
                </div>
              </div>
              <ul className="layer-panel mono ltr" aria-hidden>
                {d.design.layers.map((l, i) => <li key={i}><i />{String(i + 1).padStart(2, "0")} {l}</li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* 06 — When design moves */}
        <section className="scene s-motion" id="motion" aria-label={chapters[4].title[locale]}>
          <div className="motion-pin">
            <div className="motion-copy">
              {d.motion.lines.map((l, i) => <p key={i} className={`mo-line ${i === 1 ? "display" : "h2"}`}><Words text={l} /></p>)}
            </div>
            <div className="viewer" aria-hidden>
              <div className="vw-shape s1" /><div className="vw-shape s2" /><div className="vw-shape s3" />
              <p className="vw-text display">{locale === "ar" ? "تحرّك" : "MOVE"}</p>
              <div className="vw-ad"><img src={driveThumb(reel[0].id, 600)} alt="" loading="lazy" /><span className="mono">REC ● 00:00:12:08</span></div>
            </div>
            <div className="timeline-ui ltr" aria-hidden>
              <div className="tl-ruler mono">{Array.from({ length: 11 }, (_, i) => <span key={i}>{String(i * 12).padStart(3, "0")}f</span>)}</div>
              {["Shape 1", "Shape 2", "Shape 3", "Text", "Scene"].map((n, i) => (
                <div className="tl-track" key={n}>
                  <span className="tl-name mono">{n}</span>
                  <span className="tl-bar" style={{ ["--s" as string]: `${8 + i * 14}%`, ["--e" as string]: `${42 + i * 11}%` }} />
                  {[0, 1, 2].map((k) => <i className="kf" key={k} style={{ left: `${10 + i * 14 + k * 13}%` }} />)}
                </div>
              ))}
              <svg className="graph" viewBox="0 0 300 120"><path className="graph-curve" d="M0 110 C 120 110, 140 10, 300 10" /><circle className="graph-dot" r="5" cx="0" cy="110" /></svg>
              <span className="playhead"><b className="mono">00:00</b></span>
            </div>
          </div>
          <div className="showreel">
            <div className="sr-head">
              <p className="eyebrow">06 — {d.motion.showreel.toUpperCase()}</p>
              <a className="btn" href={localePath(locale, "/work/?f=motion")}>{d.motion.openAll} <IconArrow /></a>
            </div>
            <div className="sr-row">
              {reel.map((w, i) => (
                <button key={w.id} type="button" className="sr-card" onClick={() => setPlayer({ list: motionWorks, i: motionWorks.findIndex((m) => m.id === w.id) })} data-cursor="play" data-cursor-label={d.motion.play}>
                  <img src={driveThumb(w.id, 500)} alt="" loading="lazy" />
                  <span className="sr-play"><IconPlay /></span>
                  <span className="sr-title">{w.title[locale]}</span>
                  <span className="sr-n mono">{String(i + 1).padStart(2, "0")}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 07 — Beyond design */}
        <section className="scene s-code" id="code" aria-label={chapters[5].title[locale]}>
          <div className="code-pin">
            <div className="code-copy">
              {d.code.lines.map((l, i) => <p key={i} className={`cd-line ${i === 3 ? "h2" : "lead"}`}><Words text={l} /></p>)}
              <div className="tabs ltr" role="tablist" aria-label="DESIGN / CODE / LIVE">
                {(["design", "code", "live"] as const).map((k) => (
                  <button key={k} type="button" role="tab" aria-selected={codeTab === k} onClick={() => { setCodeTab(k); sound.play("codeShift"); }}>{d.code[k]}</button>
                ))}
              </div>
            </div>
            <div className={`code-stage tab-${codeTab}`} role="tabpanel">
              <div className="cs-design"><img src={projects[0].cover} alt={projects[0].title[locale]} loading="lazy" /></div>
              <pre className="cs-code mono ltr"><code>{CODE_SNIPPET}</code></pre>
              <div className="cs-live">
                <img src={projects[0].cover} alt="" loading="lazy" />
                <a className="btn btn-solid" href={projects[0].liveUrl} target="_blank" rel="noopener">{projects[0].title[locale]} <IconArrow /></a>
              </div>
              <div className="cs-scramble mono ltr" aria-hidden />
            </div>
          </div>
        </section>

        {/* 08 — E-commerce */}
        <section className="scene s-store" id="store" aria-label={chapters[6].title[locale]}>
          <div className="store-pin">
            <div className="store-copy">
              {d.store.lines.map((l, i) => <p key={i} className={`st-line ${i === 1 ? "h2" : "lead"}`}><Words text={l} /></p>)}
              <div className="tabs" role="tablist">
                {(["desktop", "mobile"] as const).map((k) => (
                  <button key={k} type="button" role="tab" aria-selected={device === k} onClick={() => { setDevice(k); sound.play("snap"); window.dispatchEvent(new CustomEvent("eh:device", { detail: k })); }}>{d.store[k]}</button>
                ))}
              </div>
              <ol className="st-layers mono ltr" aria-hidden>{d.store.layers.map((l, i) => <li key={i}>{String(i + 1).padStart(2, "0")} {l}</li>)}</ol>
              <div className="st-links">
                {stores.slice(0, 2).map((s) => <a key={s.slug} className="btn" href={localePath(locale, `/work/${s.slug}/`)}>{s.title[locale]} <IconArrow /></a>)}
              </div>
            </div>
            <div className="store-fallback"><img src={store.cover} alt={store.title[locale]} loading="lazy" /></div>
          </div>
        </section>

        {/* 09 — Human × AI */}
        <section className="scene s-ai" id="ai" aria-label={chapters[7].title[locale]}>
          <div className="ai-pin">
            <div className="ai-copy">
              {d.ai.lines.map((l, i) => <p key={i} className={`ai-line ${i < 2 ? "h2" : "lead"}`}><Words text={l} /></p>)}
            </div>
            <ol className="ai-steps">
              {d.ai.steps.map((s, i) => <li key={i}><b className="mono">{String(i + 1).padStart(2, "0")}</b><span>{s}</span></li>)}
            </ol>
            <p className="ai-prompt mono ltr" aria-hidden><span className="caret" /></p>
          </div>
        </section>

        {/* 10 — Project lab */}
        <section className="scene s-lab" id="lab" aria-labelledby="lab-title">
          <div className="lab-pin">
            <div className="lab-head">
              <p className="eyebrow">10 — PROJECT LAB</p>
              <h2 id="lab-title" className="display lab-title">{d.lab.title}</h2>
              <p className="lead">{d.lab.hint}</p>
            </div>
            <div className="lab-track">
              {labProjects.map((p, i) => (
                <a key={p.slug} className="lab-card" href={localePath(locale, `/work/${p.slug}/`)} style={{ ["--pbg" as string]: p.background, ["--pac" as string]: p.accent, ["--vt" as string]: `p-${p.slug}` }}
                  data-bg={p.background} data-cursor="open" data-cursor-label={d.lab.open} onClick={() => sound.play("openProject")}>
                  <span className="lab-n mono">{String(i + 1).padStart(2, "0")}</span>
                  <span className="lab-cover"><img src={p.cover} alt="" loading="lazy" /></span>
                  <span className="lab-info">
                    <span className="status" data-s={p.status}>{d.status[p.status]}</span>
                    <strong>{p.title[locale]}</strong>
                    <small>{p.summary[locale]}</small>
                  </span>
                </a>
              ))}
              <a className="lab-card lab-all" href={localePath(locale, "/work/?f=projects")}><strong className="h2">{d.lab.all}</strong><IconArrow /></a>
            </div>
          </div>
        </section>

        {/* 11 — Toolbox */}
        <section className="scene s-tools" id="tools" aria-labelledby="tools-title">
          <div className="tools-head">
            <p className="eyebrow">11 — TOOLBOX</p>
            <h2 id="tools-title" className="display">{d.tools.title}</h2>
            <p className="lead">{d.tools.hint}</p>
          </div>
          <div className="orbits">
            <img className="orbit-core" src="/brand/pablo-mark.png" alt="" width={120} height={95} />
            {skillGroups.map((g, gi) => (
              <div key={g.id} className={`orbit o${gi}`} style={{ ["--c" as string]: g.color }}>
                <span className="orbit-label mono">{g.title[locale]}</span>
                {g.tools.map((tool, ti) => {
                  const Tag = tool.href ? "a" : "span";
                  return (
                    <Tag key={tool.name} className="tool" style={{ ["--a" as string]: `${(360 / g.tools.length) * ti}deg` }}
                      {...(tool.href ? { href: localePath(locale, tool.href) } : {})}>
                      <span className="ltr">{tool.name}</span>
                    </Tag>
                  );
                })}
              </div>
            ))}
          </div>
          <ul className="tools-list sr-only">
            {skillGroups.map((g) => <li key={g.id}>{g.title[locale]}: {g.tools.map((x) => x.name).join("، ")}</li>)}
          </ul>
        </section>

        {/* 12 — Journey */}
        <section className="scene s-journey" id="journey" aria-labelledby="journey-title">
          <div className="journey-pin">
            <div className="journey-head">
              <p className="eyebrow">12 — JOURNEY</p>
              <h2 id="journey-title" className="h2">{d.journey.lines[0]}</h2>
              <p className="lead">{d.journey.lines[1]} {d.journey.lines[2]}</p>
            </div>
            <div className="journey-track">
              <svg className="journey-path" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden><path d="M0 120 C 150 20, 300 180, 450 100 S 750 20, 900 110 S 1100 160, 1200 80" /></svg>
              <ol className="milestones">
                {journey.map((m) => (
                  <li key={m.tag}><b className="mono ltr">{m.tag}</b><strong>{m.title[locale]}</strong><span>{m.text[locale]}</span></li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 13 — Services */}
        <section className="scene s-services" id="services" aria-labelledby="services-title">
          <div className="services-grid">
            <div>
              <p className="eyebrow">13 — WHAT I DO</p>
              <h2 id="services-title" className="h2">{d.services.title}</h2>
              <ul className="svc-list">
                {services.map((s, i) => (
                  <li key={s.id}>
                    <button type="button" className="svc-item" aria-expanded={service === i} onMouseEnter={() => setService(i)} onFocus={() => setService(i)} onClick={() => { setService(i); sound.play("click"); }}>
                      <span className="mono">{String(i + 1).padStart(2, "0")}</span>{s.title[locale]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <aside className="svc-preview" aria-live="polite">
              <div className="svc-media" key={svc.id}>
                <img src={svc.showcaseImage ?? driveThumb(svc.showcaseWork!, 900)} alt="" loading="lazy" />
              </div>
              <p className="lead">{svc.line[locale]}</p>
              <div className="svc-actions">
                <a className="btn btn-purple" href={svcWa} target="_blank" rel="noopener"><IconWhatsapp /> {d.services.ask}</a>
                <a className="btn" href={svc.workCategory ? localePath(locale, `/work/?f=${svc.workCategory}`) : localePath(locale, `/work/${svc.projectSlugs![0]}/`)}>{d.services.examples} <IconArrow /></a>
              </div>
            </aside>
          </div>
        </section>

        {/* 14 — Still creating */}
        <section className="scene s-future" id="future" aria-label={chapters[12].title[locale]}>
          <div className="future-pin">
            <div className="space" aria-hidden>
              {futureWorks.map((w, i) => (
                <img key={w.id} src={driveThumb(w.id, 400)} alt="" loading="lazy" className="sp-item" style={{ ["--i" as string]: i }} />
              ))}
            </div>
            <div className="future-copy">
              {d.future.lines.map((l, i) => <p key={i} className={`fu-line ${i === 3 ? "display" : "h2"}`}><Words text={l} /></p>)}
            </div>
          </div>
        </section>

        {/* 15 — Let's create */}
        <section className="scene s-contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title" className="display contact-title">
            <span className="line"><Words text={d.contact.q} /></span>
            <span className="line accent-line"><Words text={d.contact.a} /></span>
          </h2>
          <a className="contact-orb" href={profile.contact.whatsapp} target="_blank" rel="noopener" data-cursor="open" data-cursor-label={d.contact.whatsapp} onClick={() => sound.play("resolve")}>
            <span className="orb-core" /><span className="orb-label"><IconWhatsapp /> {d.contact.whatsapp}</span>
          </a>
          <div className="contact-actions">
            <a className="btn" href={`mailto:${profile.contact.email}`}><IconMail /> {d.contact.email}</a>
            <button className="btn" type="button" onClick={copyEmail} aria-live="polite"><IconCopy /> {copied ? d.contact.copied : d.contact.copy}</button>
            <a className="btn" href={profile.contact.behance} target="_blank" rel="noopener">{d.contact.behance}</a>
            <a className="btn" href={profile.cv} download><IconDownload /> {d.nav.cv}</a>
            <a className="btn" href={localePath(locale, "/work/")}>{d.contact.allWork}</a>
            <button className="btn btn-ghost" type="button" onClick={() => window.dispatchEvent(new Event("eh:replay"))}>↺ {d.nav.replay}</button>
          </div>
          <p className="eyebrow contact-email ltr">{profile.contact.email}</p>
        </section>
      </main>

      <div className="quality no-print" aria-label={d.quality.label}>
        <span className="eyebrow">{d.quality.label}</span>
        {(["high", "medium", "low", "static"] as Quality[]).map((q) => (
          <button key={q} type="button" aria-pressed={quality === q} onClick={() => setQ(q)}>{d.quality[q]}</button>
        ))}
      </div>

      {player && <Player locale={locale} list={player.list} index={player.i} onIndex={(i) => setPlayer({ ...player, i })} onClose={() => setPlayer(null)} />}
    </div>
  );
}
