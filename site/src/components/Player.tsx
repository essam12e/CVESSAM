"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Locale, Work } from "@/content/types";
import { drivePreview, driveThumb, driveView } from "@/content/works";
import { t } from "@/i18n/dict";
import { sound } from "@/audio/manager";
import { lockScroll } from "@/lib/scroll";
import { IconArrow, IconClose, IconCopy, IconExternal } from "./Icons";

/**
 * Cinematic player for Drive-hosted works. Drive's own embed supplies play/pause, volume, progress and
 * fullscreen; this shell adds next/previous, project info, a fullscreen stage, link sharing, keyboard
 * control and returns focus (and the scroll position never moves) when closed.
 */
export default function Player({ locale, list, index, onIndex, onClose }: {
  locale: Locale;
  list: Work[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const d = t(locale);
  const stage = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  const open = index !== null;
  const item = open ? list[index] : null;

  const go = useCallback((dir: 1 | -1) => {
    if (index === null) return;
    onIndex((index + dir + list.length) % list.length);
    sound.play("whoosh");
  }, [index, list.length, onIndex]);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    lockScroll(true);
    sound.duck(true);
    sound.play("openProject");
    setTimeout(() => closeBtn.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(locale === "ar" ? -1 : 1);
      if (e.key === "ArrowLeft") go(locale === "ar" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      sound.duck(false);
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open, go, onClose, locale]);

  if (!item) return null;
  const isImage = item.category === "design";
  const kindLabel = d.work.filters[item.category];

  return (
    <div className="player" role="dialog" aria-modal="true" aria-label={item.title[locale]}>
      <div className="player-top">
        <div>
          <p className="eyebrow">{kindLabel} · {String(index! + 1).padStart(2, "0")}/{String(list.length).padStart(2, "0")}</p>
          <p className="player-title">{item.title[locale]}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="icon-btn" type="button" title={d.work.share} aria-label={d.work.share}
            onClick={() => { navigator.clipboard?.writeText(driveView(item.id)); sound.play("snap"); }}><IconCopy /></button>
          <a className="icon-btn" href={driveView(item.id)} target="_blank" rel="noopener" title={d.work.openDrive} aria-label={d.work.openDrive}><IconExternal /></a>
          <button className="icon-btn" type="button" title="Fullscreen" aria-label="Fullscreen" onClick={() => stage.current?.requestFullscreen?.()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
          </button>
          <button ref={closeBtn} className="icon-btn" type="button" onClick={onClose} aria-label={d.work.close} data-cursor="close" data-cursor-label={d.work.close}><IconClose /></button>
        </div>
      </div>
      <div className="player-stage" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div ref={stage} className={`player-frame ${isImage ? "is-image" : ""}`} key={item.id}>
          {isImage
            ? <img src={driveThumb(item.id, 2000)} alt={item.title[locale]} />
            : <iframe src={drivePreview(item.id)} title={item.title[locale]} allow="autoplay; fullscreen" allowFullScreen />}
        </div>
      </div>
      <div className="player-bottom">
        <button className="btn" type="button" onClick={() => go(-1)} data-cursor="prev" data-cursor-label={d.work.prev}>
          <IconArrow style={{ transform: locale === "ar" ? "none" : "scaleX(-1)" }} /> {d.work.prev}
        </button>
        <button className="btn" type="button" onClick={() => go(1)} data-cursor="next" data-cursor-label={d.work.next}>
          {d.work.next} <IconArrow />
        </button>
      </div>
    </div>
  );
}
