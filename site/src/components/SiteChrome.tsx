"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/content/types";
import { t, localePath } from "@/i18n/dict";
import { sound } from "@/audio/manager";
import { startSmoothScroll, scrollToTarget, lockScroll } from "@/lib/scroll";
import { chapters } from "@/experience/chapters";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { profile } from "@/content/profile";
import { IconClose, IconMenu, IconSearch } from "./Icons";

function stripLocale(path: string) {
  return path.replace(/^\/en(?=\/|$)/, "") || "/";
}

export default function SiteChrome({ locale }: { locale: Locale }) {
  const d = t(locale);
  const pathname = usePathname() || "/";
  const bare = stripLocale(pathname);
  const isHome = bare === "/";
  const [open, setOpen] = useState(false);
  const [cmdk, setCmdk] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);

  // smooth scroll + header behaviour
  useEffect(() => {
    startSmoothScroll();
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      setHidden(y > lastY && y > 400);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => sound.subscribe(setSoundOn), []);

  // keyboard: Ctrl/Cmd+K palette, Esc closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmdk((v) => !v); }
      if (e.key === "Escape") { setCmdk(false); setOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => { lockScroll(open || cmdk); }, [open, cmdk]);

  const goChapter = useCallback((id: string) => {
    setOpen(false);
    if (isHome) {
      sound.play("whoosh");
      setTimeout(() => scrollToTarget(`#${id}`), 60);
    } else {
      window.location.href = `${localePath(locale, "/")}#${id}`;
    }
  }, [isHome, locale]);

  const otherLocale: Locale = locale === "ar" ? "en" : "ar";
  const switchHref = localePath(otherLocale, bare);

  const links = [
    { href: localePath(locale, "/"), label: d.nav.experience, match: "/" },
    { href: localePath(locale, "/work/"), label: d.nav.work, match: "/work/" },
    { href: localePath(locale, "/about/"), label: d.nav.about, match: "/about/" },
    { href: localePath(locale, "/services/"), label: d.nav.services, match: "/services/" },
    { href: localePath(locale, "/recruiter/"), label: d.nav.recruiter, match: "/recruiter/" },
    { href: localePath(locale, "/contact/"), label: d.nav.contact, match: "/contact/" }
  ];

  return (
    <>
      <a className="skip-link" href={isHome ? "#lab" : "#main"}>{isHome ? d.nav.skip : d.nav.skipContent}</a>
      <header className={`site-header ${hidden && !open ? "is-hidden" : ""} ${solid ? "is-solid" : ""}`}>
        <a className="brand" href={localePath(locale, "/")} data-cursor="hover">
          <span className="brand-mark" aria-hidden><i /></span>
          <span>{profile.name[locale]}</span>
        </a>
        <nav className="nav" aria-label={d.nav.menu}>
          {links.slice(1).map((l) => (
            <a key={l.href} href={l.href} aria-current={bare === l.match ? "page" : undefined}>{l.label}</a>
          ))}
        </nav>
        <div className="header-tools">
          <button className="icon-btn" type="button" onClick={() => setCmdk(true)} aria-label={d.nav.command} data-cursor="hover"><IconSearch /></button>
          <button
            className={`icon-btn sound-btn ${soundOn ? "is-on" : ""}`}
            type="button"
            aria-pressed={soundOn}
            aria-label={`${d.sound.toggle}: ${soundOn ? d.sound.on : d.sound.off}`}
            title={soundOn ? d.sound.on : d.sound.off}
            onClick={() => { sound.toggle(); sound.play("click"); }}
            data-cursor="hover"
          >
            <span className="bars" aria-hidden><i /><i /><i /></span>
          </button>
          <a className="icon-btn lang-btn" href={switchHref} hrefLang={otherLocale} lang={otherLocale} aria-label={d.nav.lang} data-cursor="hover">{d.nav.langShort}</a>
          <button className="icon-btn menu-btn" type="button" onClick={() => setOpen(true)} aria-label={d.nav.menu} aria-expanded={open}><IconMenu /></button>
        </div>
      </header>

      <div className={`drawer ${open ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-label={d.nav.menu} aria-hidden={!open} inert={!open}>
        <button className="icon-btn drawer-close" type="button" onClick={() => setOpen(false)} aria-label={d.nav.close}><IconClose /></button>
        <nav className="drawer-nav">
          {links.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>)}
        </nav>
        <div>
          <p className="eyebrow" style={{ marginBottom: 10 }}>{d.nav.chapters}</p>
          <div className="drawer-chapters">
            {chapters.map((c) => (
              <button key={c.id} type="button" onClick={() => goChapter(c.id)}><b>{c.n}</b>{c.title[locale]}</button>
            ))}
          </div>
        </div>
        <a className="btn btn-solid" href={profile.cv} download style={{ justifySelf: "start" }}>{d.nav.cv}</a>
      </div>

      <CommandPalette locale={locale} open={cmdk} onClose={() => setCmdk(false)} onChapter={goChapter} />
      <Cursor />
      <ChapterKeys enabled={isHome && !open && !cmdk} />
    </>
  );
}

/* ---------------- Command palette ---------------- */
function CommandPalette({ locale, open, onClose, onChapter }: { locale: Locale; open: boolean; onClose: () => void; onChapter: (id: string) => void }) {
  const d = t(locale);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items = useMemo(() => {
    const all = [
      ...chapters.map((c) => ({ key: `c-${c.id}`, label: c.title[locale], hint: `${d.nav.chapters} ${c.n}`, run: () => onChapter(c.id) })),
      ...projects.map((p) => ({ key: `p-${p.slug}`, label: p.title[locale], hint: d.kind[p.kind], href: localePath(locale, `/work/${p.slug}/`) })),
      ...services.map((s) => ({ key: `s-${s.id}`, label: s.title[locale], hint: d.nav.services, href: localePath(locale, "/services/") + `#${s.id}` })),
      { key: "x-contact", label: d.nav.contact, hint: profile.contact.email, href: localePath(locale, "/contact/") },
      { key: "x-cv", label: d.nav.cv, hint: "PDF", href: profile.cv },
      { key: "x-rec", label: d.nav.recruiter, hint: "/recruiter", href: localePath(locale, "/recruiter/") }
    ];
    const s = q.trim().toLowerCase();
    return s ? all.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(s)) : all;
  }, [q, locale, d, onChapter]);

  useEffect(() => { if (open) { setQ(""); setSel(0); setTimeout(() => input.current?.focus(), 20); } }, [open]);
  useEffect(() => setSel(0), [q]);

  const activate = (i: (typeof items)[number]) => {
    onClose();
    if ("run" in i && i.run) i.run();
    else if ("href" in i && i.href) window.location.href = i.href;
  };

  return (
    <div className="cmdk" hidden={!open} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="cmdk-box" role="dialog" aria-modal="true" aria-label={d.nav.command}>
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={d.nav.search}
          aria-label={d.nav.search}
          role="combobox"
          aria-expanded="true"
          aria-controls="cmdk-list"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(items.length - 1, s + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            if (e.key === "Enter" && items[sel]) activate(items[sel]);
          }}
        />
        <div className="cmdk-list" id="cmdk-list" role="listbox">
          {items.map((i, idx) => (
            <button key={i.key} type="button" role="option" aria-selected={idx === sel} onMouseEnter={() => setSel(idx)} onClick={() => activate(i)}>
              <span>{i.label}</span><small>{i.hint}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Cursor (fine pointers only) ---------------- */
function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const el = ref.current!;
    const dot = el.querySelector<HTMLElement>(".cursor-dot")!;
    const ring = el.querySelector<HTMLElement>(".cursor-ring")!;
    const label = ring.querySelector("span")!;
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0;
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; el.classList.remove("is-hidden"); };
    const loop = () => {
      rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    const over = (e: Event) => {
      const tgt = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button, input, textarea, select, [contenteditable]");
      if (!tgt || tgt.matches("input, textarea, select, [contenteditable]")) { el.dataset.state = "default"; el.classList.toggle("is-hidden", !!tgt); return; }
      const st = tgt.dataset.cursor || "hover";
      el.dataset.state = st;
      label.textContent = tgt.dataset.cursorLabel || (st === "hover" ? "" : st);
    };
    const leave = () => el.classList.add("is-hidden");
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerleave", leave);
    loop();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); document.removeEventListener("pointerover", over); document.removeEventListener("pointerleave", leave); document.documentElement.classList.remove("has-cursor"); };
  }, []);
  return (
    <div className="cursor is-hidden" ref={ref} aria-hidden data-state="default">
      <div className="cursor-ring"><span /></div>
      <div className="cursor-dot" />
    </div>
  );
}

/* ---------------- Keyboard chapter navigation (home only) ---------------- */
function ChapterKeys({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    const ids = ["intro", ...chapters.map((c) => c.id)];
    const current = () => {
      const mid = innerHeight * 0.45;
      let idx = 0;
      ids.forEach((id, i) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= mid) idx = i; });
      return idx;
    };
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Home") { e.preventDefault(); scrollToTarget(0); }
      else if (e.key === "End") { e.preventDefault(); scrollToTarget(document.documentElement.scrollHeight); }
      else if (e.key === "PageDown") { e.preventDefault(); const n = ids[Math.min(ids.length - 1, current() + 1)]; scrollToTarget(`#${n}`); sound.play("whoosh"); }
      else if (e.key === "PageUp") { e.preventDefault(); const n = ids[Math.max(0, current() - 1)]; scrollToTarget(`#${n}`); sound.play("whoosh"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
  return null;
}
