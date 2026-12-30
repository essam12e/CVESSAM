"use client";

import { useEffect, useMemo, useState } from "react";
import type { Locale, Work, WorkCategory } from "@/content/types";
import { t, localePath } from "@/i18n/dict";
import { works, driveThumb } from "@/content/works";
import { projects } from "@/content/projects";
import Player from "@/components/Player";
import { IconGrid, IconList, IconPlay } from "@/components/Icons";

type Filter = "all" | WorkCategory | "projects";
const FILTERS: Filter[] = ["all", "motion", "design", "video", "projects"];

/** Quick Mode: every work, filterable, grid or list, opens in place. Filter lives in ?f= so links can point to it. */
export default function WorkView({ locale }: { locale: Locale }) {
  const d = t(locale);
  const [filter, setFilter] = useState<Filter>("all");
  const [list, setList] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const f = new URLSearchParams(location.search).get("f") as Filter | null;
    if (f && FILTERS.includes(f)) setFilter(f);
    try { setList(localStorage.getItem("eh-view") === "list"); } catch { /* ignore */ }
  }, []);

  const choose = (f: Filter) => {
    setFilter(f);
    const u = new URL(location.href);
    if (f === "all") u.searchParams.delete("f"); else u.searchParams.set("f", f);
    history.replaceState(null, "", u);
  };
  const setView = (l: boolean) => { setList(l); try { localStorage.setItem("eh-view", l ? "list" : "grid"); } catch { /* ignore */ } };

  const items: Work[] = useMemo(() => (filter === "all" ? works : filter === "projects" ? [] : works.filter((w) => w.category === filter)), [filter]);
  const count = (f: Filter) => (f === "all" ? works.length + projects.length : f === "projects" ? projects.length : works.filter((w) => w.category === f).length);
  const showProjects = filter === "all" || filter === "projects";

  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">{works.length + projects.length} {d.work.count}</p>
        <h1 className="display">{d.work.title}</h1>
        <p className="lead">{d.work.intro}</p>
      </header>

      <div className="filters">
        <div className="filters-group" role="group" aria-label={d.work.title}>
          {FILTERS.map((f) => (
            <button key={f} type="button" className="filter" aria-pressed={filter === f} onClick={() => choose(f)}>
              {d.work.filters[f]}<sup>{count(f)}</sup>
            </button>
          ))}
        </div>
        {filter !== "projects" && (
          <div className="filters-group">
            <button type="button" className="filter" aria-pressed={!list} onClick={() => setView(false)} aria-label={d.work.grid}><IconGrid /></button>
            <button type="button" className="filter" aria-pressed={list} onClick={() => setView(true)} aria-label={d.work.list}><IconList /></button>
          </div>
        )}
      </div>

      {showProjects && (
        <section aria-label={d.work.filters.projects}>
          {filter === "all" && <h2 className="eyebrow" style={{ width: "var(--wrap)", margin: "0 auto 14px" }}>{d.work.filters.projects}</h2>}
          <div className="p-grid">
            {projects.map((p) => (
              <a key={p.slug} className="p-card" href={localePath(locale, `/work/${p.slug}/`)} style={{ ["--pbg" as string]: p.background, ["--vt" as string]: `p-${p.slug}` }} data-cursor="open" data-cursor-label={d.work.view}>
                <span className={`cover ${p.coverRatio}`}><img src={p.cover} alt="" loading="lazy" style={{ viewTransitionName: `p-${p.slug}` }} /></span>
                <span className="row"><h3>{p.title[locale]}</h3><span className="status" data-s={p.status}>{d.status[p.status]}</span></span>
                <p>{p.summary[locale]}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section aria-label={d.work.title}>
          {filter === "all" && <h2 className="eyebrow" style={{ width: "var(--wrap)", margin: "0 auto 14px" }}>{d.work.filters.motion} · {d.work.filters.design} · {d.work.filters.video}</h2>}
          <div className={`gallery${list ? " is-list" : ""}`}>
            {items.map((w, i) => (
              <button key={w.id} type="button" className="g-item" onClick={() => setOpen(i)} data-cursor="play" data-cursor-label={w.category === "design" ? d.work.view : d.work.play}>
                <img src={driveThumb(w.id, list ? 200 : 600)} alt="" loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = "0"; }} />
                <figcaption><strong>{w.title[locale]}</strong><small>{d.work.filters[w.category]}</small></figcaption>
                {w.category !== "design" && <span className="play" aria-hidden><IconPlay /></span>}
              </button>
            ))}
          </div>
        </section>
      )}

      <Player locale={locale} list={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </div>
  );
}
