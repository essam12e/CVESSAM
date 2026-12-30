// © 2027 عصام حمود — جميع الحقوق محفوظة.
import { CAREER_START, driveThumb, driveView, drivePreview, latestIds, motionWorks, imageIds, videoIds, labProjects, websites } from "./data.js";
import { en, ui } from "./i18n.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const pad = (n) => String(n).padStart(2, "0");
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* غير متاح */ } }
};
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

/* ---------- الأعمال ---------- */
// المقاطع القصيرة الموجودة في assets/loops لتحريك لوحات البكرة
const LOOPS = [
  "1ezRal0ioC-aDM--e6ONM9kz0--oSj37s", "1XAgf_j5g1VvELnBcrgLYekqIGK-IkaZD", "11ZLq8ElNX2I3uUJtjeoFo2527udigdMI", "1QXF0J7MtBQ0BBJ2ya3j5tJWW-4e5ogox",
  "135SEQKCehD9XlaepRoCJYjPxSd5Jiijx", "1GRSh_qjGDHGJm4QmbIRt9vgFyfdOzKey", "1Hd7riu3HAngNz0W4BLhbwz7XsR7IMgbb", "1cUn9Ss2PchRu4ZK3WPIdrVorhH5vxCBD",
  "16ZxjUNv6sJQ-_9j8Hqo-WToZVFOKkKxp", "1WrMmNciLNiXYDl0WoxMFu65tCfDH-XGV", "1DA9V4HwDEy1CXdEuo_gH-8mtM63gEz1w", "1HHWI7MpnGhgH8a7eIYAJP3K4ajYyxevO"
];
const drive = (id, category, ar, enTitle) => ({
  id, category, title: { ar, en: enTitle }, thumb: `assets/thumbs/${id}.webp`, remote: driveThumb(id, 640),
  loop: LOOPS.includes(id) ? `assets/loops/${id}.mp4` : null, url: driveView(id),
  ...(category === "image" ? { full: driveThumb(id, 2000) } : { embed: drivePreview(id) })
});
const motion = motionWorks.map(([id, ar, e]) => drive(id, "motion", ar, e));
const images = imageIds.map((id, i) => drive(id, "image", `تصميم ${pad(i + 1)}`, `Design ${pad(i + 1)}`));
const videos = videoIds.map((id, i) => drive(id, "video", `فيديو ${pad(i + 1)}`, `Video ${pad(i + 1)}`));
const sites = websites.map((s) => ({ category: "web", title: { ar: s.title, en: s.title }, thumb: s.image, full: s.image, url: s.url }));
const works = [];
for (let i = 0; i < Math.max(motion.length, images.length); i++) [motion, images, sites, videos].forEach((l) => l[i] && works.push(l[i]));
const reel = [...new Set([...latestIds, ...LOOPS])].map((id) => works.find((w) => w.id === id)).filter(Boolean).slice(0, 12);

$(".js-years").textContent = new Date().getFullYear() - CAREER_START;
$(".js-work-count").textContent = works.length;
$(".js-motion-count").textContent = motion.length;

/* ---------- اللغة ---------- */
let lang = "ar";
const ar = {};
$$("[data-i18n]").forEach((n) => (ar[n.dataset.i18n] ??= n.textContent.trim()));
const t = (k) => ui[lang][k];

function splitWords(n) {
  const words = n.textContent.trim().split(/\s+/);
  n.setAttribute("aria-label", words.join(" "));
  n.replaceChildren(...words.flatMap((w, i) => {
    const inner = el("span", { textContent: w });
    const outer = el("span", { className: "w", ariaHidden: "true" }, inner);
    outer.style.setProperty("--i", i);
    return [outer, " "];
  }));
  if (!/^H\d$/.test(n.tagName)) n.setAttribute("role", "text");
}

function setLanguage(next) {
  lang = next;
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";
  const dict = lang === "ar" ? ar : en;
  $$("[data-i18n]").forEach((n) => {
    n.textContent = dict[n.dataset.i18n] ?? ar[n.dataset.i18n];
    if (n.hasAttribute("data-split")) splitWords(n);
  });
  const b = $("#langToggle");
  b.textContent = lang === "ar" ? "EN" : "ع";
  b.setAttribute("aria-label", lang === "ar" ? "English" : "العربية");
  store.set("portfolio-language", lang);
  renderLab();
  renderGrid();
  setReel(reelI);
}

/* ---------- المختبر ---------- */
function renderLab() {
  $("#labCards").replaceChildren(...labProjects.map((p) => el("article", { className: "lab-card before" },
    el("h3", { textContent: p.name[lang] }),
    el("p", { className: "body", textContent: p.desc[lang] }),
    btn("a", t("visit"), { href: p.url, target: "_blank", rel: "noopener" })
  )));
  setLab(labI);
}
function btn(tag, label, props) {
  const b = el(tag, { className: "btn", ...props }, el("span", { textContent: label }));
  b.insertAdjacentHTML("beforeend", '<i class="ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></i>');
  return b;
}
let labI = -1, reelI = -1;
function setLab(i) {
  labI = i;
  $$(".lab-card").forEach((c, j) => {
    c.classList.toggle("on", j === i);
    c.classList.toggle("before", i === -1 ? true : j > i);
  });
}
function setReel(i) {
  reelI = i;
  $("#reelUi").classList.toggle("on", i >= 0);
  if (i >= 0) $("#reelName").textContent = reel[i].title[lang];
}

/* ---------- الأرشيف ---------- */
const PAGE = 20;
let filter = "all", shown = PAGE;
const filtered = () => (filter === "all" ? works : works.filter((w) => w.category === filter));
function renderGrid() {
  const list = filtered();
  $("#grid").replaceChildren(...list.slice(0, shown).map((w, i) => {
    const img = el("img", { alt: "", loading: "lazy", decoding: "async", width: 520, height: w.category === "web" ? 325 : 924 });
    img.addEventListener("error", () => { if (w.remote && img.src !== w.remote) img.src = w.remote; });
    img.addEventListener("load", () => { img.width = img.naturalWidth; img.height = img.naturalHeight; });
    img.src = w.thumb;
    const c = el("button", { type: "button", className: "card" }, el("span", {}, img), el("strong", { textContent: w.title[lang] }));
    c.addEventListener("click", () => openBox(list, i));
    return c;
  }));
  $("#more").hidden = shown >= list.length;
  $$("[data-count]").forEach((n) => (n.textContent = n.dataset.count === "all" ? works.length : works.filter((w) => w.category === n.dataset.count).length));
}
$$("#filters button").forEach((b) => b.addEventListener("click", () => {
  filter = b.dataset.filter;
  shown = PAGE;
  $$("#filters button").forEach((o) => o.setAttribute("aria-pressed", o === b));
  renderGrid();
}));
$("#more").addEventListener("click", () => { shown += PAGE; renderGrid(); });

/* ---------- العارض ---------- */
const box = $("#lightbox");
let boxList = works, boxI = 0, lastFocus = null, lenis = null;
function showBox() {
  const w = boxList[boxI];
  const media = w.embed
    ? el("iframe", { src: w.embed, allow: "autoplay; fullscreen", allowFullscreen: true, title: w.title[lang] })
    : el("img", { src: w.full, alt: w.title[lang], referrerPolicy: "no-referrer" });
  if (!w.embed && w.id) media.addEventListener("error", () => { media.src = w.thumb; }, { once: true });
  $("#lbMedia").replaceChildren(media);
  $("#lbTitle").textContent = w.title[lang];
  $("#lbLink").textContent = w.id ? t("drive") : t("visit");
  $("#lbLink").href = w.url;
}
function openBox(list, i) {
  boxList = list; boxI = i; lastFocus = document.activeElement;
  box.hidden = false;
  showBox();
  lenis?.stop();
  $("#lbClose").focus();
}
function closeBox() {
  box.hidden = true;
  $("#lbMedia").replaceChildren();
  lenis?.start();
  lastFocus?.focus?.({ preventScroll: true });
}
const stepBox = (d) => { boxI = (boxI + d + boxList.length) % boxList.length; showBox(); };
$("#lbClose").addEventListener("click", closeBox);
$("#lbPrev").addEventListener("click", () => stepBox(-1));
$("#lbNext").addEventListener("click", () => stepBox(1));
$("#lbMedia").addEventListener("click", (e) => { if (e.target.id === "lbMedia") closeBox(); });
addEventListener("keydown", (e) => {
  if (box.hidden) return;
  if (e.key === "Escape") closeBox();
  if (e.key === "ArrowRight") stepBox(lang === "ar" ? -1 : 1);
  if (e.key === "ArrowLeft") stepBox(lang === "ar" ? 1 : -1);
  if (e.key === "Tab") {
    const f = $$("button, a, iframe", box);
    const edge = e.shiftKey ? f[0] : f[f.length - 1];
    if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
  }
});
$("#pabloFilm").addEventListener("click", () => openBox(motion, 0));

/* ---------- الصوت: يُولّد داخل المتصفح ويتبع سرعة التمرير ---------- */
let audio = null;
$("#sound").addEventListener("click", (e) => {
  const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
  e.currentTarget.setAttribute("aria-pressed", on);
  if (!audio) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain(), lp = ctx.createBiquadFilter(), delay = ctx.createDelay(1.5), fb = ctx.createGain();
    master.gain.value = 0;
    lp.type = "lowpass"; lp.frequency.value = 320; lp.Q.value = 3;
    delay.delayTime.value = 0.42; fb.gain.value = 0.45;
    [55, 82.4, 110.3, 164.6].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = i % 2 ? "triangle" : "sawtooth"; o.frequency.value = f; g.gain.value = 0.09 / (i + 1);
      o.connect(g).connect(lp); o.start();
    });
    lp.connect(master).connect(ctx.destination);
    delay.connect(fb).connect(delay); delay.connect(master);
    audio = { ctx, master, lp, delay };
  }
  audio.ctx.resume();
  audio.on = on;
  audio.master.gain.setTargetAtTime(on ? 0.55 : 0, audio.ctx.currentTime, 0.5);
});
// نغمة قصيرة عند عبور كل نقطة على التايملاين
function ping(i) {
  if (!audio?.on) return;
  const { ctx, delay, master } = audio, o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
  o.type = "sine"; o.frequency.value = 330 * [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3][i % 9];
  g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
  o.connect(g); g.connect(delay); g.connect(master); o.start(); o.stop(now + 1.2);
}

/* ---------- الإقلاع ---------- */
$("#langToggle").addEventListener("click", () => { setLanguage(lang === "ar" ? "en" : "ar"); rebuild?.(); });
let rebuild = null;
setLanguage(store.get("portfolio-language") === "en" ? "en" : "ar");

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
function goStatic() {
  root.classList.add("static");
  $("#loader").remove();
  $$(".lab-card").forEach((c) => c.classList.add("on"));
}
const hasGl = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();

if (reduce || !hasGl) goStatic();
else start().catch((err) => { console.error(err); goStatic(); });

async function start() {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const num = $("#ldNum");
  let pct = 0, target = 30;
  const tick = setInterval(() => { pct += (target - pct) * 0.14; num.textContent = Math.round(pct); }, 30);

  const { createWorld } = await import("./world.js");
  target = 62;
  const touch = matchMedia("(pointer: coarse)").matches;
  const world = createWorld({
    canvas: $("#stage"), lab: labProjects, reel, getRtl: () => root.dir === "rtl",
    onLab: setLab, onReel: setReel, lite: touch || innerWidth < 800 || (navigator.hardwareConcurrency || 8) < 4
  });
  await Promise.race([
    document.fonts.load('800 100px "Alexandria"', "الآن 2020 NOW"),
    new Promise((ok) => setTimeout(ok, 3000))
  ]).catch(() => {});
  target = 85;

  const acts = $$("main > section").map((n) => ({ id: n.id, n, tone: n.dataset.tone, beats: $$(".beat", n).map((b) => ({ b, in: +b.dataset.in, out: +b.dataset.out })) }));
  const keys = $$(".track a");
  let vh = innerHeight, total = 1, lastW = 0;

  function measure() {
    vh = $("#hero .pin").offsetHeight;
    const map = {};
    acts.forEach((a) => {
      a.top = a.n.getBoundingClientRect().top + scrollY;
      a.h = a.n.offsetHeight;
      map[a.id] = { top: a.top, len: Math.max(1, a.h - vh) };
    });
    total = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    keys.forEach((k) => k.style.setProperty("--at", `${(Math.min(map[k.dataset.key].top / total, 1) * 100).toFixed(2)}%`));
    world.setMap(map);
  }
  function resize() {
    // تجاهل تغيّر شريط العنوان على الجوال
    if (innerWidth === lastW && touch) return measure();
    lastW = innerWidth;
    const c = $("#stage");
    world.resize(c.clientWidth, c.clientHeight);
    measure();
  }
  resize();
  await world.load();
  target = 100;

  let rt;
  addEventListener("resize", () => { const w = lastW; resize(); if (innerWidth !== w || !touch) { clearTimeout(rt); rt = setTimeout(world.rebuild, 180); } });
  new ResizeObserver(measure).observe($("#archive"));
  rebuild = () => { measure(); world.rebuild(); };

  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, autoRaf: false });
  lenis.stop();
  const goto = (hash, now) => {
    const a = acts.find((x) => "#" + x.id === hash);
    if (!a) return false;
    const y = a.id === "hero" ? 0 : a.id === "finale" ? total : a.top + (a.id === "archive" ? 0 : Math.max(0, a.h - vh) * ({ about: 0.05, work: 0.34, contact: 0.3 }[a.id] ?? 0.13));
    lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 2.4, easing: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2) });
    return true;
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && goto(a.getAttribute("href"))) e.preventDefault();
  });

  /* المؤشر */
  const tip = $("#tip");
  let held = false, moved = 0, px = 0;
  const onUi = (n) => n.closest?.("a, button, .lightbox, .top, .timeline");
  addEventListener("pointermove", (e) => {
    world.pointer(e.clientX, e.clientY, e.pointerType === "touch");
    if (held) { const d = e.clientX - px; px = e.clientX; moved += Math.abs(d); world.drag(d); }
    if (e.pointerType === "touch") return;
    const hit = !onUi(e.target) && world.pick();
    tip.classList.toggle("on", !!hit && !held);
    if (hit) {
      tip.textContent = hit.lab !== undefined ? t("open") : t("play");
      tip.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 18}px)`;
    }
    document.body.style.cursor = hit ? "pointer" : "";
    $("#drag").style.cursor = hit ? "pointer" : "";
  }, { passive: true });
  $("#drag").addEventListener("pointerdown", (e) => { if (reelI < 0) return; held = world.held = true; moved = 0; px = e.clientX; });
  ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, () => { held = world.held = false; }));
  addEventListener("pointerdown", (e) => world.pointer(e.clientX, e.clientY, e.pointerType === "touch"));
  addEventListener("click", (e) => {
    if (onUi(e.target) || !box.hidden) return;
    if (moved > 8) { moved = 0; return; }
    const hit = world.pick();
    if (hit?.lab !== undefined) open(labProjects[hit.lab].url, "_blank", "noopener");
    else if (hit?.reel !== undefined) openBox(reel, hit.reel);
    else world.shock();
  });
  $("#reelPrev").addEventListener("click", () => world.nudge(-1));
  $("#reelNext").addEventListener("click", () => world.nudge(1));
  $("#reelOpen").addEventListener("click", () => reelI >= 0 && openBox(reel, reelI));

  /* الحلقة الرئيسية */
  const tc = $("#tc"), head = $("#playhead");
  let last = performance.now(), cur = "", shownTc = "", live = "";
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    lenis.raf(now);
    if (!box.hidden) return;
    const y = lenis.animatedScroll ?? scrollY;
    world.frame(y, now / 1000, dt);

    let act = acts[0];
    acts.forEach((a) => {
      if (a.top <= y + vh * 0.3) act = a;
      const p = (y - a.top) / Math.max(1, a.h - vh);
      a.beats.forEach((k) => {
        const on = p >= k.in && p < k.out;
        if (on !== k.on) { k.b.classList.toggle("on", on); k.on = on; }
        k.b.classList.toggle("before", p < k.in);
      });
    });
    if (act.id !== cur) {
      cur = act.id;
      document.body.dataset.tone = act.tone;
      document.body.dataset.act = cur;
      document.body.classList.toggle("at-hero", cur === "hero");
      keys.forEach((k) => (k.dataset.key === cur ? k.setAttribute("aria-current", "true") : k.removeAttribute("aria-current")));
      ping(acts.indexOf(act));
    }
    if (world.bgCss !== live) root.style.setProperty("--live", (live = world.bgCss));
    const p = Math.min(1, y / total);
    head.style.setProperty("--p", p.toFixed(4));
    const f = Math.round(p * 90 * 24), s = `${pad(Math.floor(f / 24))}:${pad(f % 24)}`;
    if (s !== shownTc) tc.textContent = shownTc = s;
    if (audio?.on) audio.lp.frequency.setTargetAtTime(280 + Math.min(2200, Math.abs(lenis.velocity) * 45), audio.ctx.currentTime, 0.12);
  }

  // أول إطار قبل فتح الستارة حتى تكون الشيدرات جاهزة
  scrollTo(0, 0);
  if (location.hash) goto(location.hash, true);
  world.frame(lenis.animatedScroll ?? 0, 0, 0.016);
  requestAnimationFrame(loop);
  await new Promise((ok) => setTimeout(ok, 500));
  clearInterval(tick);
  num.textContent = 100;
  const ld = $("#loader");
  ld.classList.add("open");
  lenis.start();
  world.startMedia();
  setTimeout(() => ld.remove(), 1700);
  if (new URLSearchParams(location.search).has("debug")) window.__w = { world, lenis, acts, measure };
}
