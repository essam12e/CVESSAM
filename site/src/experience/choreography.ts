"use client";
/*
 * Choreography: every scroll-driven animation of the journey lives here, inside one gsap.context
 * so a single revert() cleans up tweens, ScrollTriggers and listeners.
 * Each scene follows the same shape: anticipation → main element → secondary elements → hold to read → exit.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Locale } from "@/content/types";
import type { Quality } from "@/animations/tokens";
import { ease } from "@/animations/tokens";
import { sound } from "@/audio/manager";
import { scrollToTarget, getLenis } from "@/lib/scroll";
import { chapters } from "./chapters";
import type { IdeaField, Shape } from "./field";

gsap.registerPlugin(ScrollTrigger);

interface Opts {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  quality: Quality;
  locale: Locale;
  onProgress: (p: number) => void;
  onLoaded: () => void;
}

const SHAPES: [string, Shape, number][] = [
  // section id, particle shape, field opacity
  ["intro", "dot", 1],
  ["who", "burst", 0.45],
  ["pixel", "grid", 0.9],
  ["design", "curves", 1],
  ["motion", "timeline", 0.9],
  ["code", "wire", 0.85],
  ["store", "none", 0],
  ["ai", "network", 1],
  ["lab", "burst", 0.2],
  ["tools", "orbits", 0.85],
  ["journey", "path", 0.7],
  ["services", "burst", 0.15],
  ["future", "logo", 1],
  ["contact", "dot", 1]
];

export async function runChoreography(o: Opts): Promise<() => void> {
  const { root, canvas, quality, locale } = o;
  const q = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const qa = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));
  const isStatic = quality === "static";
  const mobile = innerWidth < 760;
  const rtl = locale === "ar";
  root.classList.toggle("is-static", isStatic);

  /* ---------------- 01 preloader: real progress ---------------- */
  let field: IdeaField | null = null;
  let done = 0;
  const tasks: Promise<unknown>[] = [];
  const counter = { v: 0 };
  const total = isStatic ? 2 : 3;
  const tick = () => { done++; gsap.to(counter, { v: done / total, duration: 0.5, ease: ease.out, onUpdate: () => o.onProgress(counter.v) }); };
  const track = <T,>(p: Promise<T>) => { tasks.push(p.then((v) => { tick(); return v; }, () => { tick(); })); };

  track(document.fonts.ready);
  track(new Promise<void>((res) => { const img = new Image(); img.onload = img.onerror = () => res(); img.src = q<HTMLImageElement>(".who-photo img").currentSrc || q<HTMLImageElement>(".who-photo img").src; }));
  if (!isStatic) {
    track((async () => {
      const { IdeaField } = await import("./field");
      try { field = await new IdeaField(canvas, quality).init("/brand/pablo-mark.png"); field.start(); }
      catch { field = null; root.classList.add("no-webgl"); }
    })());
  }

  // preloader drawing runs while loading (SVG path drawing + breathing dot)
  const pre = q(".preloader");
  const prePaths = qa<SVGPathElement>(".pre-path, .pre-ring");
  prePaths.forEach((p) => { const l = (p as SVGGeometryElement).getTotalLength(); p.style.strokeDasharray = `${l}`; p.style.strokeDashoffset = `${l}`; });
  const preTl = gsap.timeline();
  preTl.to(".pre-dot", { scale: 1.6, transformOrigin: "50% 50%", repeat: -1, yoyo: true, duration: 0.9, ease: ease.sine }, 0)
    .to(prePaths, { strokeDashoffset: 0, duration: 1.4, stagger: 0.18, ease: ease.inOut }, 0.1);

  await Promise.all(tasks);
  await new Promise((r) => setTimeout(r, 380)); // let the counter land on 100 before leaving

  const ctx = gsap.context(() => {}, root);

  /* ---------------- leave preloader ---------------- */
  ctx.add(() => {
    gsap.timeline({ onComplete: () => { preTl.kill(); pre.style.display = "none"; } })
      .to(".pre-mark", { scale: 0.2, opacity: 0, duration: 0.6, ease: ease.inOut })
      .to(".pre-count, .pre-phrase", { opacity: 0, y: -10, duration: 0.4 }, 0)
      .to(pre, { clipPath: "circle(0% at 50% 50%)", duration: 1.0, ease: ease.expoInOut }, 0.25);
    o.onLoaded();
    sound.play("pulse");
  });

  /* ---------------- 02 gate intro ---------------- */
  ctx.add(() => {
    const words = qa(".s-enter .w > span");
    gsap.from(words, { yPercent: 115, rotate: rtl ? -3 : 3, duration: 1.1, stagger: 0.07, ease: ease.expo, delay: 0.55 });
    gsap.from(".enter-actions > *", { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: ease.out, delay: 1.1 });
    gsap.from(".enter-meta, .scroll-cue", { opacity: 0, duration: 1.2, delay: 1.5 });
  });

  if (isStatic) {
    // STATIC quality: content shown plainly, a soft fade per scene, no pinning.
    ctx.add(() => {
      qa(".scene").forEach((s) => gsap.from(s.querySelectorAll(".w > span"), { yPercent: 100, duration: 0.6, stagger: 0.01, scrollTrigger: { trigger: s, start: "top 80%", once: true } }));
    });
    setupHud(ctx, root, locale);
    setupEvents(ctx, root, null);
    return () => ctx.revert();
  }

  /* ---------------- generic line reveals (non-pinned copy) ---------------- */
  const revealWords = (scope: Element | string, scrub = false, start = "top 75%") =>
    gsap.from(gsap.utils.toArray<HTMLElement>(`${typeof scope === "string" ? scope : ""} .w > span`, typeof scope === "string" ? root : scope), {
      yPercent: 110, duration: 0.9, stagger: 0.035, ease: ease.expo,
      scrollTrigger: { trigger: scope as gsap.DOMTarget, start, ...(scrub ? { scrub: 0.6, end: "top 25%" } : { toggleActions: "play none none reverse" }) }
    });

  /* ---------------- 03 who ---------------- */
  ctx.add(() => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#who", start: "top top", end: mobile ? "+=140%" : "+=180%", pin: ".s-who", scrub: 0.8, anticipatePin: 1 } });
    tl.fromTo(".who-name-ar", { yPercent: 30, opacity: 0, clipPath: "inset(0 0 100% 0)" }, { yPercent: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 1, ease: ease.out }, 0)
      .fromTo(".who-photo", { yPercent: 18, scale: 1.12, opacity: 0 }, { yPercent: 0, scale: 1, opacity: 1, duration: 1.2, ease: ease.out }, 0.15)
      .fromTo(".who-name-en", { xPercent: rtl ? -12 : 12, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1, ease: ease.out }, 0.35)
      .from(".who-guides path, .who-guides circle", { opacity: 0, duration: 0.6, stagger: 0.05 }, 0.4)
      .from(".who-copy h2 .w > span", { yPercent: 110, duration: 0.6, stagger: 0.05, ease: ease.expo }, 0.7)
      .from(".who-lines .w > span", { yPercent: 110, duration: 0.6, stagger: 0.025, ease: ease.expo }, 0.9)
      .from(".who-meta, .s-who .chip", { opacity: 0, y: 12, duration: 0.5 }, 1.5)
      // depth: layers drift apart before the exit (camera dolly)
      .to(".who-name-ar", { yPercent: -18, duration: 1 }, 2.0)
      .to(".who-photo", { yPercent: -6, scale: 1.04, duration: 1 }, 2.0)
      .to(".who-name-en", { yPercent: -30, duration: 1 }, 2.0);
    // cursor-reactive light on the portrait
    const photo = q(".who-photo");
    const onMove = (e: PointerEvent) => {
      const r = photo.getBoundingClientRect();
      photo.style.setProperty("--lx", `${((e.clientX - r.left) / r.width) * 100}%`);
      photo.style.setProperty("--ly", `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    photo.addEventListener("pointermove", onMove);
    return () => photo.removeEventListener("pointermove", onMove);
  });

  /* ---------------- 04 first pixel ---------------- */
  ctx.add(() => {
    const lines = qa(".px-line");
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#pixel", start: "top top", end: mobile ? "+=220%" : "+=280%", pin: ".pixel-pin", scrub: 0.8 } });
    tl.fromTo(".pixel-square", { scale: 0.004 }, { scale: 1, duration: 1.2, ease: "power2.in" }, 0) // extreme macro zoom into one pixel
      .from(lines[0].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.4, stagger: 0.05 }, 0.2)
      .to(lines[0], { opacity: 0, duration: 0.3 }, 1.0)
      .set(".pixel-art", { opacity: 1 }, 1.2)
      .to(".pixel-square", { opacity: 0, duration: 0.3 }, 1.2)
      .fromTo(".pixel-art", { scale: 9 }, { scale: 1, duration: 1.6, ease: "power2.out" }, 1.2) // pull back: the pixel belonged to a real design
      .fromTo(".px-grid", { opacity: 0.9 }, { opacity: 0, duration: 0.8 }, 2.0)
      .to(".px-high", { opacity: 1, duration: 0.6 }, 2.2) // pixel reconstruction
      .from(lines[1].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.3 }, 1.4)
      .from(lines[2].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.3 }, 1.7)
      .from(lines[3].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.3, stagger: 0.05 }, 2.0)
      .to(".px-trio", { opacity: 0, duration: 0.3 }, 2.6)
      .from(lines[4].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.5, stagger: 0.04 }, 2.7)
      .from(".pixel-coords", { opacity: 0, duration: 0.3 }, 0.1)
      .to({}, { duration: 0.6 });
  });

  /* ---------------- 05 design universe ---------------- */
  ctx.add(() => {
    const layers = qa(".ab-layer");
    const panel = qa(".layer-panel li");
    const path = q<SVGPathElement>(".bz-path");
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#design", start: "top top", end: mobile ? "+=240%" : "+=320%", pin: ".design-pin", scrub: 0.8 } });
    tl.from(".design-copy .eyebrow", { opacity: 0, duration: 0.2 }, 0)
      .from(qa(".dz-line")[0].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.4, stagger: 0.05 }, 0);
    layers.forEach((l, i) => {
      tl.fromTo(l, { opacity: 0, y: 30, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: ease.out, onStart: () => sound.play("snap") }, 0.25 + i * 0.32)
        .to(panel[i], { color: "#08090b", duration: 0.1 }, 0.25 + i * 0.32);
    });
    tl.to(path, { strokeDashoffset: 0, duration: 0.8, ease: "none" }, 1.6)
      .from(".bz-anchor, .bz-ctrl, .bz-handle", { scale: 0, transformOrigin: "50% 50%", duration: 0.3, stagger: 0.05 }, 2.0);
    qa(".dz-line").slice(1).forEach((l, i) => tl.from(l.querySelectorAll(".w > span"), { yPercent: 110, duration: 0.35, stagger: 0.03 }, 0.9 + i * 0.55));
    tl.from(".dz-tools", { opacity: 0, y: 16, duration: 0.3 }, 2.4)
      // exploded view: layers separate in depth, then snap back together
      .to(".artboard", { rotateX: 52, rotateZ: rtl ? 8 : -8, scale: 0.82, duration: 0.7, ease: ease.inOut }, 2.7)
      .to(layers, { z: (i) => i * (mobile ? 30 : 55), duration: 0.7, ease: ease.inOut, onStart: () => sound.play("granular") }, 2.7)
      .to(layers, { z: 0, duration: 0.5, ease: ease.inOut, onStart: () => sound.play("reverseImpact") }, 3.6)
      .to(".artboard", { rotateX: 0, rotateZ: 0, scale: 1, duration: 0.5, ease: ease.inOut }, 3.6)
      .to({}, { duration: 0.4 });

    // interactive Bézier: drag control points (pointer + keyboard)
    const svg = q<SVGSVGElement>(".bezier");
    const c1 = q<SVGCircleElement>(".bz-ctrl.c1"), c2 = q<SVGCircleElement>(".bz-ctrl.c2");
    const h1 = q<SVGLineElement>(".bz-handle.h1"), h2 = q<SVGLineElement>(".bz-handle.h2");
    const redraw = () => {
      const p1 = [c1.cx.baseVal.value, c1.cy.baseVal.value], p2 = [c2.cx.baseVal.value, c2.cy.baseVal.value];
      path.setAttribute("d", `M40 400 C ${p1[0]} ${p1[1]}, ${p2[0]} ${p2[1]}, 360 400`);
      h1.setAttribute("x2", `${p1[0]}`); h1.setAttribute("y2", `${p1[1]}`);
      h2.setAttribute("x2", `${p2[0]}`); h2.setAttribute("y2", `${p2[1]}`);
      gsap.set(path, { strokeDasharray: "none", strokeDashoffset: 0 });
    };
    let drag: SVGCircleElement | null = null;
    const toSvg = (e: PointerEvent) => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(svg.getScreenCTM()!.inverse());
    };
    const down = (e: PointerEvent) => { drag = e.target as SVGCircleElement; drag.setPointerCapture(e.pointerId); sound.play("click"); };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const p = toSvg(e);
      drag.setAttribute("cx", `${Math.round(Math.max(0, Math.min(400, p.x)) / 20) * 20}`); // snap to grid
      drag.setAttribute("cy", `${Math.round(Math.max(0, Math.min(500, p.y)) / 20) * 20}`);
      redraw();
    };
    const up = () => { if (drag) sound.play("snap"); drag = null; };
    const key = (e: KeyboardEvent) => {
      const c = e.target as SVGCircleElement; const step = 20;
      const map: Record<string, [number, number]> = { ArrowUp: [0, -step], ArrowDown: [0, step], ArrowLeft: [-step, 0], ArrowRight: [step, 0] };
      const m = map[e.key]; if (!m) return; e.preventDefault();
      c.setAttribute("cx", `${c.cx.baseVal.value + m[0]}`); c.setAttribute("cy", `${c.cy.baseVal.value + m[1]}`); redraw(); sound.play("click");
    };
    [c1, c2].forEach((c) => { c.addEventListener("pointerdown", down); c.addEventListener("keydown", key); });
    svg.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    return () => { [c1, c2].forEach((c) => { c.removeEventListener("pointerdown", down); c.removeEventListener("keydown", key); }); svg.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  });

  /* ---------------- 06 when design moves ---------------- */
  ctx.add(() => {
    const kfs = qa(".kf");
    const graph = q<SVGPathElement>(".graph-curve");
    const gLen = graph.getTotalLength();
    const gDot = q<SVGCircleElement>(".graph-dot");
    const stamp = q(".playhead b");
    const lines = qa(".mo-line");
    const state = { p: 0 };
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#motion", start: "top top", end: mobile ? "+=260%" : "+=360%", pin: ".motion-pin", scrub: 0.6 } });
    tl.from(".timeline-ui", { yPercent: 40, opacity: 0, duration: 0.4, ease: ease.out }, 0)
      .from(".tl-bar", { scaleX: 0, transformOrigin: "left center", duration: 0.4, stagger: 0.05 }, 0.1)
      .to(state, {
        p: 1, duration: 3, ease: "none",
        onUpdate: () => {
          const x = state.p * 100;
          (q(".playhead") as HTMLElement).style.left = `${x}%`;
          const frames = Math.round(state.p * 120);
          stamp.textContent = `00:${String(Math.floor(frames / 24)).padStart(2, "0")}:${String(frames % 24).padStart(2, "0")}`;
          kfs.forEach((k) => {
            const on = parseFloat(k.style.left) <= x;
            if (on && !k.classList.contains("on")) sound.play("keyframe");
            k.classList.toggle("on", on);
          });
          const pt = graph.getPointAtLength(gLen * state.p);
          gDot.setAttribute("cx", `${pt.x}`); gDot.setAttribute("cy", `${pt.y}`);
        }
      }, 0.3)
      // the viewer answers the keyframes: shapes → type → a real ad
      .fromTo(".vw-shape.s1", { x: -120, scale: 0.4 }, { x: 0, scale: 1, duration: 0.6, ease: ease.overshoot }, 0.4)
      .fromTo(".vw-shape.s2", { borderRadius: "0%", rotate: -45 }, { borderRadius: "50%", rotate: 0, duration: 0.6 }, 0.6)
      .fromTo(".vw-shape.s3", { y: 120, scaleY: 0.2 }, { y: 0, scaleY: 1, duration: 0.5, ease: ease.overshoot }, 0.8) // squash & stretch
      .to(".vw-shape", { scale: 0, opacity: 0, duration: 0.4, stagger: 0.05, ease: "power2.in" }, 1.5) // match cut
      .fromTo(".vw-text", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.5, ease: ease.inOut }, 1.65)
      .to(".vw-text", { letterSpacing: "0.3em", opacity: 0, duration: 0.5 }, 2.3)
      .fromTo(".vw-ad", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.7, ease: ease.inOut }, 2.4) // video mask reveal
      .from(lines[0].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.3, stagger: 0.04 }, 0.2)
      .to(lines[0], { opacity: 0.25, duration: 0.2 }, 1.0)
      .from(lines[1].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.35, stagger: 0.04 }, 1.0)
      .from(lines[2].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.3, stagger: 0.04 }, 1.8)
      .from(lines[3].querySelectorAll(".w > span"), { yPercent: 110, duration: 0.3, stagger: 0.03 }, 2.4)
      .to({}, { duration: 0.4 });
    // showreel row enters with speed-ramped stagger
    gsap.from(".sr-card", { y: 80, opacity: 0, rotate: (i) => (i % 2 ? 3 : -3), duration: 1, stagger: { each: 0.06, ease: "power2.in" }, ease: ease.expo, scrollTrigger: { trigger: ".showreel", start: "top 80%" } });
  });

  /* ---------------- 07 beyond design ---------------- */
  ctx.add(() => {
    const scr = q(".cs-scramble");
    const glyphs = "{}<>/=;:()[]01#$%&*+-ـابتثجحخدذرزسشصضطظعغفقكلمنهوي";
    let scrTween: gsap.core.Tween | null = null;
    const scramble = () => {
      scrTween?.kill();
      const rows = 14, cols = mobile ? 26 : 44;
      const st = { p: 0 };
      scrTween = gsap.to(st, {
        p: 1, duration: 1.6, ease: "power2.inOut",
        onUpdate: () => {
          let out = "";
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) out += Math.random() < 1 - st.p ? glyphs[(Math.random() * glyphs.length) | 0] : " ";
            out += "\n";
          }
          scr.textContent = out;
        },
        onComplete: () => { scr.textContent = ""; }
      });
      sound.play("codeShift");
    };
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#code", start: "top top", end: mobile ? "+=160%" : "+=200%", pin: ".code-pin", scrub: 0.7, onEnter: scramble, onEnterBack: scramble } });
    const lines = qa(".cd-line");
    // freeze-frame → wireframe → code → UI
    tl.fromTo(".code-stage", { filter: "grayscale(1) contrast(1.4)", scale: 0.92 }, { filter: "grayscale(0) contrast(1)", scale: 1, duration: 1.4, ease: ease.out }, 0)
      .fromTo(".code-stage", { outline: "1px solid rgba(77,201,255,0.9)", outlineOffset: "-12px" }, { outlineOffset: "0px", outline: "1px solid rgba(77,201,255,0)", duration: 1.2 }, 0.2);
    lines.forEach((l, i) => tl.from(l.querySelectorAll(".w > span"), { yPercent: 110, duration: 0.4, stagger: 0.03 }, 0.15 + i * 0.4));
    tl.from(".s-code .tabs", { opacity: 0, y: 10, duration: 0.3 }, 1.6).to({}, { duration: 0.5 });
  });

  /* ---------------- 08 e-commerce (3D monitor) ---------------- */
  ctx.add(() => {
    let deviceReady = false;
    const st = { visible: 0, explode: 0, phone: 0, turn: 0 };
    let phoneOverride: number | null = null;
    const push = () => field?.deviceState({ ...st, phone: phoneOverride ?? st.phone });
    ScrollTrigger.create({
      trigger: "#store", start: "top 200%", once: true,
      onEnter: async () => {
        if (!field) { root.classList.add("no-device"); return; }
        try { await field.ensureDevice(q<HTMLImageElement>(".store-fallback img").src); deviceReady = true; root.classList.add("has-device"); push(); }
        catch { root.classList.add("no-device"); }
      }
    });
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#store", start: "top top", end: mobile ? "+=260%" : "+=340%", pin: ".store-pin", scrub: 0.8 } });
    const lines = qa(".st-line");
    const layerItems = qa(".st-layers li");
    tl.to(st, { visible: 1, turn: rtl ? 0.35 : -0.35, duration: 1, ease: ease.out, onUpdate: push }, 0) // camera approaches the screen
      .to(st, { explode: 1, turn: 0, duration: 1.1, ease: ease.inOut, onUpdate: push, onStart: () => sound.play("granular") }, 1.0) // screen portal: layers separate
      .to(layerItems, { opacity: 1, x: 0, duration: 0.2, stagger: 0.15 }, 1.1)
      .to(st, { explode: 0, duration: 0.8, ease: ease.inOut, onUpdate: push, onStart: () => sound.play("reverseImpact") }, 2.4) // reassemble
      .to(st, { phone: 1, turn: rtl ? -0.2 : 0.2, duration: 0.9, ease: ease.inOut, onUpdate: push }, 3.1) // responsive morph to phone
      .to(st, { visible: 0, duration: 0.6, onUpdate: push }, 4.2);
    lines.forEach((l, i) => tl.from(l.querySelectorAll(".w > span"), { yPercent: 110, duration: 0.35, stagger: 0.03 }, 0.2 + i * 0.6));
    tl.from(".s-store .tabs, .st-links", { opacity: 0, y: 10, duration: 0.3 }, 2.2);
    const onDevice = (e: Event) => { phoneOverride = (e as CustomEvent).detail === "mobile" ? 1 : 0; if (deviceReady) push(); };
    window.addEventListener("eh:device", onDevice);
    return () => window.removeEventListener("eh:device", onDevice);
  });

  /* ---------------- 09 human × AI ---------------- */
  ctx.add(() => {
    const steps = qa(".ai-steps li");
    const prompt = q(".ai-prompt");
    const texts = rtl
      ? ["> فكرة: متجر يذكّر العملاء بالتجديد", "> مخطط: لوحة · اشتراكات · تذكيرات", "> تصميم: ألوان، خطوط، مكوّنات", "> كود: npm run build ✓", "> تطبيق: نسخة تقدر تجربها ↗"]
      : ["> idea: a store tool that reminds customers to renew", "> wireframe: dashboard · subscriptions · reminders", "> design: colour, type, components", "> code: npm run build ✓", "> app: a version you can try ↗"];
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#ai", start: "top top", end: mobile ? "+=200%" : "+=260%", pin: ".ai-pin", scrub: 0.7 } });
    const lines = qa(".ai-line");
    lines.forEach((l, i) => tl.from(l.querySelectorAll(".w > span"), { yPercent: 110, duration: 0.35, stagger: 0.03 }, i * 0.35));
    steps.forEach((s, i) => {
      tl.to(s, { opacity: 1, color: "#f5f4ef", duration: 0.2, onStart: () => { prompt.firstChild ? (prompt.firstChild.textContent = texts[i]) : prompt.prepend(document.createTextNode(texts[i])); sound.play("keyframe"); }, onReverseComplete: () => { if (prompt.firstChild) prompt.firstChild.textContent = texts[Math.max(0, i - 1)]; } }, 0.5 + i * 0.4)
        .to(s.querySelector("b"), { color: "#4dc9ff", duration: 0.2 }, 0.5 + i * 0.4);
    });
    tl.to({}, { duration: 0.5 });
  });

  /* ---------------- 10 project lab: horizontal gallery + project colours ---------------- */
  ctx.add(() => {
    const track = q(".lab-track");
    const cards = qa(".lab-card");
    const dist = () => Math.max(0, track.scrollWidth - innerWidth + 40);
    const tw = gsap.to(track, {
      x: () => (rtl ? dist() : -dist()), ease: "none",
      scrollTrigger: {
        trigger: "#lab", start: "top top", end: () => `+=${dist()}`, pin: ".lab-pin", scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: () => {
          const mid = innerWidth / 2;
          let best: HTMLElement | null = null, bd = 1e9;
          cards.forEach((c) => { const r = c.getBoundingClientRect(); const dd = Math.abs(r.left + r.width / 2 - mid); if (dd < bd) { bd = dd; best = c; } });
          const bg = (best as HTMLElement | null)?.dataset.bg;
          if (bg) (q(".s-lab") as HTMLElement).style.setProperty("--lab-bg", bg);
        }
      }
    });
    gsap.from(cards, { y: 60, opacity: 0, duration: 0.9, stagger: 0.06, ease: ease.expo, scrollTrigger: { trigger: "#lab", start: "top 70%" } });
    revealWords(".lab-head", false, "top 80%");
    return () => tw.kill();
  });

  /* ---------------- 11 toolbox orbits ---------------- */
  ctx.add(() => {
    gsap.from(".orbit", { scale: 0.3, opacity: 0, rotate: -40, duration: 1.4, stagger: 0.12, ease: ease.expo, scrollTrigger: { trigger: ".orbits", start: "top 75%" } });
    gsap.from(".orbit-core", { scale: 0, rotate: -180, duration: 1.2, ease: "back.out(1.6)", scrollTrigger: { trigger: ".orbits", start: "top 70%", onEnter: () => sound.play("logoReveal") } });
    revealWords(".tools-head");
  });

  /* ---------------- 12 journey ---------------- */
  ctx.add(() => {
    const path = q<SVGPathElement>(".journey-path path");
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const ms = qa(".milestones li");
    const track = q(".journey-track");
    const dist = () => Math.max(0, track.scrollWidth - innerWidth + 80);
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#journey", start: "top top", end: () => `+=${Math.max(innerHeight * 1.6, dist() * 1.2)}`, pin: ".journey-pin", scrub: 0.7, invalidateOnRefresh: true } });
    tl.to(path, { strokeDashoffset: 0, duration: 2, ease: "none" }, 0)
      .to(track, { x: () => (rtl ? dist() : -dist()), duration: 2, ease: "none" }, 0);
    ms.forEach((m, i) => tl.from(m, { opacity: 0, y: 40, duration: 0.25, ease: ease.out, onStart: () => sound.play("keyframe") }, 0.1 + i * (1.8 / ms.length)));
    revealWords(".journey-head");
  });

  /* ---------------- 13 services ---------------- */
  ctx.add(() => {
    gsap.from(".svc-item", { yPercent: 60, opacity: 0, duration: 0.8, stagger: 0.05, ease: ease.expo, scrollTrigger: { trigger: ".svc-list", start: "top 80%" } });
    gsap.from(".svc-preview", { clipPath: "inset(0 0 100% 0)", duration: 1.2, ease: ease.expoInOut, scrollTrigger: { trigger: ".services-grid", start: "top 70%" } });
  });

  /* ---------------- 14 still creating: spatial fly-through ---------------- */
  ctx.add(() => {
    const items = qa(".sp-item");
    items.forEach((it, i) => {
      const a = i * 2.39996; // golden angle spiral
      const rad = 22 + (i % 5) * 9;
      gsap.set(it, { xPercent: -50, yPercent: -50, x: `${Math.cos(a) * rad}vw`, y: `${Math.sin(a) * rad * 0.6}vh`, z: -i * 260 });
    });
    const lines = qa(".fu-line");
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#future", start: "top top", end: mobile ? "+=240%" : "+=300%", pin: ".future-pin", scrub: 0.8 } });
    tl.fromTo(".space", { z: -400 }, { z: items.length * 260, duration: 3, ease: "none" }, 0); // camera fly-through
    lines.forEach((l, i) => tl.from(l.querySelectorAll(".w > span"), { yPercent: 110, duration: 0.3, stagger: 0.03 }, 0.3 + i * 0.6).to(l, { opacity: i === 3 ? 1 : 0.35, duration: 0.2 }, 0.3 + i * 0.6 + 0.5));
    tl.to(".space", { opacity: 0, duration: 0.5 }, 2.6);
  });

  /* ---------------- 15 contact: the dot becomes the button ---------------- */
  ctx.add(() => {
    gsap.from(".contact-orb", { scale: 0.02, duration: 1.4, ease: ease.expo, scrollTrigger: { trigger: "#contact", start: "top 60%", onEnter: () => sound.play("resolve") } });
    gsap.from(".contact-actions > *", { y: 20, opacity: 0, duration: 0.6, stagger: 0.05, ease: ease.out, scrollTrigger: { trigger: ".contact-actions", start: "top 90%" } });
    revealWords("#contact", false, "top 70%");
  });

  /* ---------------- field morph across scenes ----------------
   * Created after every pin so positions include pin spacing. One deterministic mapping from scroll
   * position to (from, to, t): jumping anywhere on the page lands on the right shape. */
  ctx.add(() => {
    const marks = SHAPES.map(([id]) => ScrollTrigger.create({ trigger: `#${id}`, start: "top top" }));
    let lastId = "";
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (st) => {
        const y = st.scroll(), vh = innerHeight;
        let i = 0;
        for (let k = 1; k < marks.length; k++) if (y >= marks[k].start - vh) i = k;
        const prev = SHAPES[Math.max(0, i - 1)], cur = SHAPES[i];
        const t = i === 0 ? 1 : gsap.utils.clamp(0, 1, (y - (marks[i].start - vh)) / (vh * 0.85));
        field?.setMorph(prev[1], cur[1], t);
        field?.setFieldOpacity(prev[2] + (cur[2] - prev[2]) * t);
        if (cur[0] !== lastId && t > 0.5) { lastId = cur[0]; sound.play(cur[0] === "store" || cur[0] === "lab" ? "air" : "granular"); }
      }
    });
    // design universe is an ivory world: switch background, particle palette and blending
    ScrollTrigger.create({
      trigger: "#design", start: "top 55%", end: "bottom 45%",
      onToggle: (st) => {
        root.dataset.world = st.isActive ? "ivory" : "";
        field?.setBlending(st.isActive);
        field?.setColors(st.isActive ? "#101114" : "#f5f4ef", "#8257ff");
      }
    });
  });

  setupHud(ctx, root, locale);
  setupEvents(ctx, root, field);

  // hidden interaction: double-click the gate dot area = particle burst
  ctx.add(() => {
    const onDbl = () => { field?.scatter(0.6); sound.play("pulse"); setTimeout(() => field?.scatter(0), 600); };
    q(".s-enter").addEventListener("dblclick", onDbl);
    return () => q(".s-enter").removeEventListener("dblclick", onDbl);
  });

  const onVis = () => field?.pauseForHidden(document.hidden);
  document.addEventListener("visibilitychange", onVis);
  requestAnimationFrame(() => ScrollTrigger.refresh());
  // restore deep link (#chapter) after pins exist
  if (location.hash) setTimeout(() => scrollToTarget(location.hash, true), 120);

  return () => {
    document.removeEventListener("visibilitychange", onVis);
    ctx.revert();
    (field as IdeaField | null)?.dispose();
  };
}

/* ---------------- HUD: chapter number, name, progress ---------------- */
function setupHud(ctx: gsap.Context, root: HTMLElement, locale: Locale) {
  ctx.add(() => {
    const n = root.querySelector<HTMLElement>(".hud-n")!;
    const title = root.querySelector<HTMLElement>(".hud-title")!;
    const bar = root.querySelector<HTMLElement>(".hud-bar i")!;
    const hud = root.querySelector<HTMLElement>(".hud")!;
    chapters.forEach((c) => {
      const el = document.getElementById(c.id === "enter" ? "intro" : c.id);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el, start: "top 50%", end: "bottom 50%",
        onToggle: (st) => { if (st.isActive) { n.textContent = c.n; title.textContent = c.title[locale]; history.replaceState(null, "", c.id === "enter" ? location.pathname : `#${c.id}`); } }
      });
    });
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: (st) => { bar.style.transform = `scaleX(${st.progress})`; hud.classList.toggle("is-on", st.progress > 0.02 && st.progress < 0.985); } });
  });
}

/* ---------------- custom events from the React layer ---------------- */
function setupEvents(ctx: gsap.Context, root: HTMLElement, field: IdeaField | null) {
  ctx.add(() => {
    const onEnter = () => {
      // elements are pulled into the dot, then the world expands (camera push-in)
      field?.setMorph("dot", "burst", 0);
      gsap.timeline()
        .to(".enter-inner", { scale: 0.92, opacity: 0, filter: "blur(6px)", duration: 0.6, ease: "power2.in" })
        .add(() => { scrollToTarget("#who"); }, 0.45)
        .set(".enter-inner", { clearProps: "all" }, 1.8);
    };
    const onReplay = () => {
      sound.play("whoosh");
      const l = getLenis();
      if (l) l.scrollTo(0, { duration: 2.2 }); else window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("eh:enter", onEnter);
    window.addEventListener("eh:replay", onReplay);
    return () => { window.removeEventListener("eh:enter", onEnter); window.removeEventListener("eh:replay", onReplay); };
  });
  void root;
}
