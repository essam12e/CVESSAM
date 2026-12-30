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
}

/* ---------- المختبر والألواح ---------- */
function renderLab() {
  $("#labCards").replaceChildren(...labProjects.map((p) => {
    const link = el("a", { className: "btn", href: p.url, target: "_blank", rel: "noopener" }, el("span", { textContent: t("visit") }));
    return el("article", { className: "lab-card" }, el("h3", { textContent: p.name[lang] }), el("p", { textContent: p.desc[lang] }), link);
  }));
  setCard(deck.id, deck.i);
}
const deck = { id: "work", i: -1 };
const deckItems = { work: reel, lab: labProjects };
function setCard(id, i) {
  if (i < 0 && deck.id !== id) return;
  deck.id = id; deck.i = i;
  $("#deckUi").classList.toggle("on", i >= 0);
  if (i >= 0) {
    $("#deckLabel").textContent = id === "lab" ? t("visit") : t("play");
    $("#deckPrev").disabled = i === 0;
    $("#deckNext").disabled = i === deckItems[id].length - 1;
    $("#deckOpen").setAttribute("aria-label", `${$("#deckLabel").textContent}: ${(deckItems[id][i].title || deckItems[id][i].name)[lang]}`);
  }
  $$(".lab-card").forEach((c, j) => c.classList.toggle("on", id === "lab" && j === i));
}
function openCard(id, i) {
  if (id === "lab") open(labProjects[i].url, "_blank", "noopener");
  else openBox(reel, i);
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
function setFilter(f) {
  filter = f;
  shown = PAGE;
  $$("#filters button").forEach((o) => o.setAttribute("aria-pressed", o.dataset.filter === f));
  renderGrid();
}
$$("#filters button").forEach((b) => b.addEventListener("click", () => setFilter(b.dataset.filter)));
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
// نغمة قصيرة عند دخول كل قسم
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
  const num = $("#ldNum"), ring = $("#ldRing");
  let pct = 0, target = 30;
  const show = (v) => { num.textContent = Math.round(v); ring.style.strokeDashoffset = 100 - v; };
  const tick = setInterval(() => show((pct += (target - pct) * 0.14)), 30);

  const { createWorld } = await import("./world.js");
  target = 62;
  const touch = matchMedia("(pointer: coarse)").matches;
  const world = createWorld({
    canvas: $("#stage"),
    decks: [{ id: "work", items: reel, aspect: 9 / 16 }, { id: "lab", items: labProjects, aspect: 860 / 1864 }],
    label: (it) => it.name ? { title: it.name[lang], tag: t("site") } : { title: it.title[lang], tag: t("motion") },
    getRtl: () => root.dir === "rtl", onCard: setCard,
    lite: touch || innerWidth < 800 || (navigator.hardwareConcurrency || 8) < 4
  });
  await Promise.race([
    Promise.all([400, 700].map((w) => document.fonts.load(`${w} 100px "Alexandria"`, "بابلو Pablo 2027"))),
    new Promise((ok) => setTimeout(ok, 3000))
  ]).catch(() => {});
  target = 85;

  const acts = $$("main > section").map((n) => ({ id: n.id, n, beats: $$(".beat", n).map((b) => ({ b, in: +b.dataset.in, out: +b.dataset.out })) }));
  const keys = $$(".nav a");
  let vh = innerHeight, total = 1, lastW = 0;

  function measure() {
    vh = $("#hero .pin").offsetHeight;
    const map = {};
    acts.forEach((a) => {
      a.top = a.n.getBoundingClientRect().top + scrollY;
      a.h = a.n.offsetHeight;
      map[a.id] = { top: a.top, len: Math.max(1, a.h - vh) };
    });
    total = Math.max(1, root.scrollHeight - innerHeight);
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
  const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  const go = (y, duration = 2.2) => lenis.scrollTo(y, { duration, easing: ease });
  const goto = (hash, now) => {
    const a = acts.find((x) => "#" + x.id === hash);
    if (!a) return false;
    const y = a.id === "hero" ? 0 : a.id === "finale" ? total : a.id === "archive" ? a.top
      : a.id === "work" || a.id === "lab" ? world.cardY(a.id, 0) : a.top + Math.max(0, a.h - vh) * ({ about: 0.4, contact: 0.4 }[a.id] ?? 0.1);
    if (now) lenis.scrollTo(y, { immediate: true, force: true }); else go(y);
    return true;
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && goto(a.getAttribute("href"))) e.preventDefault();
  });
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => { setFilter(b.dataset.go); measure(); goto("#archive"); }));
  const step = (d) => { const i = deck.i + d; if (deck.i >= 0 && i >= 0 && i < deckItems[deck.id].length) go(world.cardY(deck.id, i), 1.3); };
  $("#deckPrev").addEventListener("click", () => step(-1));
  $("#deckNext").addEventListener("click", () => step(1));
  $("#deckOpen").addEventListener("click", () => deck.i >= 0 && openCard(deck.id, deck.i));

  /* المؤشر */
  const tip = $("#tip");
  const onUi = (n) => n.closest?.("a, button, .lightbox, .top, .archive");
  addEventListener("pointermove", (e) => {
    const mouse = e.pointerType !== "touch";
    world.pointer(e.clientX, e.clientY, !mouse);
    if (!mouse) return;
    const hit = !onUi(e.target) && world.pick();
    tip.classList.toggle("on", !!hit);
    if (hit) {
      tip.textContent = hit.deck === "lab" ? t("open") : t("play");
      tip.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 18}px)`;
    }
    document.body.style.cursor = hit ? "pointer" : "";
  }, { passive: true });
  addEventListener("click", (e) => {
    if (onUi(e.target) || !box.hidden) return;
    world.pointer(e.clientX, e.clientY, true);
    const hit = world.pick();
    if (hit) openCard(hit.deck, hit.i);
  });

  /* الحلقة الرئيسية */
  let last = performance.now(), cur = "";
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
      document.body.dataset.act = cur;
      const key = cur === "services" || cur === "experience" ? "about" : cur === "archive" ? "work" : cur === "finale" ? "contact" : cur;
      keys.forEach((k) => (k.dataset.key === key ? k.setAttribute("aria-current", "true") : k.removeAttribute("aria-current")));
      ping(acts.indexOf(act));
    }
    if (audio?.on) audio.lp.frequency.setTargetAtTime(280 + Math.min(2200, Math.abs(lenis.velocity) * 45), audio.ctx.currentTime, 0.12);
  }

  // أول إطار قبل إخفاء شاشة التحميل حتى تكون الشيدرات جاهزة
  scrollTo(0, 0);
  if (location.hash) goto(location.hash, true);
  world.frame(lenis.animatedScroll ?? 0, 0, 0.016);
  requestAnimationFrame(loop);
  await new Promise((ok) => setTimeout(ok, 500));
  clearInterval(tick);
  show(100);
  const ld = $("#loader");
  ld.classList.add("open");
  lenis.start();
  world.startMedia();
  setTimeout(() => ld.remove(), 1500);
  if (new URLSearchParams(location.search).has("debug")) window.__w = { world, lenis, acts, measure };
}
