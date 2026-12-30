/* PABLO — story page. Original design and code for essam's portfolio. */
(() => {
  const thumb = (id, w = 600) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
  const preview = (id) => `https://drive.google.com/file/d/${id}/preview`;

  // Curated motion works (Drive ids from the main site).
  const reel = [
    ["1ezRal0ioC-aDM--e6ONM9kz0--oSj37s", "فيلم علامة بابلو"],
    ["1XAgf_j5g1VvELnBcrgLYekqIGK-IkaZD", "توصيل الأسنان"],
    ["11ZLq8ElNX2I3uUJtjeoFo2527udigdMI", "ماجيك ستور | ريل ٢"],
    ["1QXF0J7MtBQ0BBJ2ya3j5tJWW-4e5ogox", "نواعم | شوقر بير"],
    ["135SEQKCehD9XlaepRoCJYjPxSd5Jiijx", "الكيف الأصيل"],
    ["1GRSh_qjGDHGJm4QmbIRt9vgFyfdOzKey", "ماجيك ستور | روايح"],
    ["1Hd7riu3HAngNz0W4BLhbwz7XsR7IMgbb", "نواعم | حرب العناية"],
    ["1cUn9Ss2PchRu4ZK3WPIdrVorhH5vxCBD", "أورا للعطور"],
    ["1Qe1cKjfieC92OWvlRAIaDStfuBpX1-jv", "لمسة ديور"],
    ["1WrMmNciLNiXYDl0WoxMFu65tCfDH-XGV", "جوي جارز"],
    ["16ZxjUNv6sJQ-_9j8Hqo-WToZVFOKkKxp", "نايف تويز | جريندايزر"],
    ["1zWdl2HRcfMCVJqD7wFnxWMw_mpu4ybdg", "ليالي جلو"]
  ];
  const sites = [
    ["Sahel 2031", "../assets/website-sahel.png", "https://sahel2031.twsaa.com/"],
    ["Atyab Alghada", "../assets/website-atyab.png", "https://atyab-sa.com/"],
    ["ORIMA Group", "../assets/website-orima.png", "https://orimagroup.com/ar"],
    ["RZ Store", "../assets/website-rzstore.png", "https://storerz.com/"]
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Build content ----------
  const strip = $("#strip");
  reel.forEach(([id, title], i) => {
    const b = document.createElement("button");
    b.className = "shot";
    b.type = "button";
    b.innerHTML = `<img loading="lazy" src="${thumb(id)}" alt="${title}" />
      <span class="shot-play" aria-hidden="true">▶</span>
      <span class="shot-info"><small>SHOT ${String(i + 1).padStart(2, "0")}</small><b>${title}</b></span>`;
    b.addEventListener("click", () => openPlayer(id, title));
    strip.appendChild(b);
  });
  $("#sites").innerHTML = sites.map(([t, img, url]) =>
    `<a class="site" href="${url}" target="_blank" rel="noopener"><div class="site-bar"><i></i><i></i><i></i></div><img loading="lazy" src="${img}" alt="${t}" /><p>${t}</p></a>`
  ).join("");

  // Split headings into words (never letters: Arabic letters must stay joined).
  $$(".split").forEach((el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement("span");
            s.className = "ch";
            s.textContent = w;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(el);
  });

  // ---------- Sound (synthesised, off by default) ----------
  let ctx = null, soundOn = false;
  const soundBtn = $("#soundBtn");
  const blip = (f = 880, d = 0.06, v = 0.05) => {
    if (!soundOn || !ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(v, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + d);
  };
  soundBtn.addEventListener("click", () => {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? "صوت: شغّال" : "صوت: مطفي";
    soundBtn.classList.toggle("is-on", soundOn);
    blip(660);
  });

  // ---------- Intro timecode ----------
  const tc = $("#tc");
  const t0 = performance.now();
  let tcRaf;
  const tick = () => {
    const f = Math.floor(((performance.now() - t0) / 1000) * 24);
    const p = (n) => String(n).padStart(2, "0");
    tc.textContent = `00:${p(Math.floor(f / 1440) % 60)}:${p(Math.floor(f / 24) % 60)}:${p(f % 24)}`;
    tcRaf = requestAnimationFrame(tick);
  };
  tick();

  // ---------- Player ----------
  const player = $("#player"), frame = $("#playerFrame");
  function openPlayer(id, title) {
    frame.src = preview(id);
    $("#playerTitle").textContent = title;
    player.hidden = false;
    lenis && lenis.stop();
    blip(520);
  }
  const closePlayer = () => { player.hidden = true; frame.src = "about:blank"; lenis && lenis.start(); };
  $("#playerClose").addEventListener("click", closePlayer);
  player.addEventListener("click", (e) => { if (e.target === player) closePlayer(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !player.hidden) closePlayer(); });

  // ---------- Scroll engine ----------
  let lenis = null;
  gsap.registerPlugin(ScrollTrigger);
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  // ---------- Intro → start ----------
  const intro = $("#intro");
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    intro.classList.add("is-gone");
    document.body.classList.remove("is-locked");
    cancelAnimationFrame(tcRaf);
    lenis && lenis.start();
    blip(440, 0.12);
    ScrollTrigger.refresh();
  };
  intro.addEventListener("click", start);
  addEventListener("keydown", (e) => { if (!started && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); start(); } });

  if (reduce) return;

  // Headline words rise in, scene by scene.
  $$(".scene").forEach((sc) => {
    const words = $$(".split .ch", sc);
    if (words.length) {
      gsap.from(words, {
        yPercent: 110, opacity: 0, rotate: -4, stagger: 0.06, duration: 1, ease: "expo.out",
        scrollTrigger: { trigger: sc, start: "top 70%" }
      });
    }
    $$(".fade", sc).forEach((p) => gsap.from(p, { y: 30, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 85%" } }));
    $$(".slate", sc).forEach((s) => gsap.from(s.children, { x: -20, opacity: 0, stagger: 0.08, duration: 0.6, scrollTrigger: { trigger: s, start: "top 85%", onEnter: () => blip(1200, 0.03, 0.03) } }));
  });

  // 02: the frame zooms in like a lens pull, frame counter fills.
  const frameEl = $("#frame");
  gsap.fromTo(frameEl, { scale: 0.6, borderRadius: 40 }, {
    scale: 1, borderRadius: 4, ease: "none",
    scrollTrigger: { trigger: ".s-frame", start: "top bottom", end: "center center", scrub: true }
  });
  const cells = $$(".frames-row span");
  ScrollTrigger.create({
    trigger: ".s-frame", start: "top center", end: "bottom center",
    onUpdate: (st) => { const n = Math.round(st.progress * cells.length); cells.forEach((c, i) => c.classList.toggle("on", i < n)); }
  });

  // 03: layers slide in and their fill tracks scroll.
  $$(".layer").forEach((l, i) => {
    gsap.from(l, { xPercent: i % 2 ? -30 : 30, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: l, start: "top 90%" } });
    gsap.to(l, { "--p": 1, ease: "none", scrollTrigger: { trigger: l, start: "top 85%", end: "top 35%", scrub: true } });
  });

  // 04: letters of PABLO (Latin, safe to split) drop in with weight.
  gsap.from("#nameWord span", {
    yPercent: -120, opacity: 0, stagger: 0.09, duration: 1.1, ease: "bounce.out",
    scrollTrigger: { trigger: ".s-name", start: "top 60%" }
  });
  gsap.from(".name-mark", { rotate: -120, scale: 0.3, opacity: 0, duration: 1.2, ease: "back.out(1.6)", scrollTrigger: { trigger: ".s-name", start: "top 60%" } });

  // 05: pinned horizontal filmstrip.
  const pin = $(".reel-pin");
  const dist = () => Math.max(0, strip.scrollWidth - innerWidth);
  gsap.to(strip, {
    x: () => dist(), ease: "none",
    scrollTrigger: { trigger: "#reel", start: "top top", end: () => "+=" + dist(), pin, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 }
  });

  // 06: sites deal in like cards.
  gsap.from(".site", { y: 80, rotate: (i) => (i % 2 ? 4 : -4), opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".sites", start: "top 85%" } });

  // 07: CUT fills in.
  gsap.to("#cut", { color: "#f2ede4", ease: "none", scrollTrigger: { trigger: "#cut", start: "top bottom", end: "bottom 70%", scrub: true } });

  // ---------- Timeline + HUD ----------
  const scenes = $$(".scene");
  const marks = $("#tlMarks");
  const fill = $("#tlFill"), head = $("#tlHead"), hud = $("#hudScene");
  const buildMarks = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    marks.innerHTML = "";
    scenes.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = s.dataset.label;
      b.style.left = (Math.min(1, s.offsetTop / max) * 100) + "%";
      b.addEventListener("click", () => (lenis ? lenis.scrollTo(s) : s.scrollIntoView({ behavior: "smooth" })));
      marks.appendChild(b);
    });
  };
  ScrollTrigger.addEventListener("refresh", buildMarks);
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: (st) => {
      fill.style.width = (st.progress * 100) + "%";
      head.style.left = (st.progress * 100) + "%";
    }
  });
  scenes.forEach((s, i) => ScrollTrigger.create({
    trigger: s, start: "top center", end: "bottom center",
    onToggle: (st) => {
      if (!st.isActive) return;
      hud.textContent = "SCENE " + s.dataset.scene;
      $$("button", marks).forEach((b, j) => b.classList.toggle("is-on", j === i));
    }
  }));
  buildMarks();
})();
