import type { Project } from "./types";

/**
 * Projects with a page under /work/[slug].
 * Only facts that are already public on essam's site are used; optional fields stay empty.
 * Status "live" = reachable at liveUrl when this was written (Dec 2026).
 */
export const projects: Project[] = [
  {
    slug: "jaddid",
    title: { ar: "جَدِّد", en: "Jaddid" },
    kind: "web-app",
    status: "live",
    summary: {
      ar: "منصة لإدارة اشتراكات المتاجر: تتابع مواعيد التجديد وتجهّز تذكيرات العملاء من لوحة واحدة.",
      en: "Subscription manager for online stores: track renewals and prepare customer reminders from one dashboard."
    },
    cover: "/media/lab/jaddid.jpg",
    coverRatio: "portrait",
    accent: "#4d8dff",
    background: "#0f1d3a",
    role: { ar: "فكرة، تصميم، وبناء", en: "Idea, design and build" },
    liveUrl: "https://j-addid.com",
    featured: true,
    sortOrder: 1
  },
  {
    slug: "trend-box",
    title: { ar: "ترند بوكس", en: "Trend Box" },
    kind: "web-app",
    status: "live",
    summary: {
      ar: "منصة أبحاث تسويقية تكشف الإعلانات والترندات وتتابع المنافسين على تيك توك وإنستقرام ويوتيوب.",
      en: "Marketing research platform for ads, trends and competitor tracking across TikTok, Instagram and YouTube."
    },
    cover: "/media/lab/trendbox.jpg",
    coverRatio: "portrait",
    accent: "#ff4f6d",
    background: "#1a0d12",
    role: { ar: "فكرة، تصميم، وبناء", en: "Idea, design and build" },
    liveUrl: "https://trend-box.online",
    featured: true,
    sortOrder: 2
  },
  {
    slug: "ratbha",
    title: { ar: "رتّبها", en: "Ratbha" },
    kind: "desktop-app",
    status: "live",
    summary: {
      ar: "برنامج ويندوز يرتّب ملفاتك تلقائيًا حسب النوع أو التاريخ، مع معاينة قبل النقل وتراجع بضغطة.",
      en: "Windows app that sorts your files by type or date, with a preview before moving and one-click undo."
    },
    cover: "/media/lab/ratbha.jpg",
    coverRatio: "portrait",
    accent: "#4dc9ff",
    background: "#08121e",
    role: { ar: "فكرة، تصميم، وبناء", en: "Idea, design and build" },
    liveUrl: "https://atbha.vercel.app/",
    featured: true,
    sortOrder: 3
  },
  {
    slug: "nitaaq-map",
    title: { ar: "نطاق ماب", en: "Nitaaq Map" },
    kind: "web-app",
    status: "live",
    summary: {
      ar: "يحوّل موقعك في خرائط جوجل إلى رمز QR مؤقت تشاركه بأمان.",
      en: "Turns a Google Maps location into a temporary QR code you can share safely."
    },
    cover: "/media/lab/nitaaq-map.jpg",
    coverRatio: "portrait",
    accent: "#3fd0c0",
    background: "#0a2b30",
    role: { ar: "فكرة، تصميم، وبناء", en: "Idea, design and build" },
    liveUrl: "https://nitaaq-map.vercel.app/",
    sortOrder: 4
  },
  {
    slug: "nitaaq-save-numbers",
    title: { ar: "نطاق | حفظ الأرقام", en: "Nitaaq Save Numbers" },
    kind: "extension",
    status: "live",
    summary: {
      ar: "إضافة كروم تستخرج الأرقام من واتساب ويب وتحفظها بأسمائك وتصدّرها VCF أو Excel.",
      en: "Chrome extension that pulls numbers from WhatsApp Web and exports them as VCF, Excel or CSV."
    },
    cover: "/media/lab/save-numbers.jpg",
    coverRatio: "portrait",
    accent: "#30c27a",
    background: "#022b25",
    role: { ar: "فكرة، تصميم، وبناء", en: "Idea, design and build" },
    liveUrl: "https://nitaaq-save-numbers.vercel.app/",
    sortOrder: 5
  },
  {
    slug: "nitaaq-image-links",
    title: { ar: "نطاق | روابط الصور", en: "Nitaaq Image Links" },
    kind: "web-app",
    status: "live",
    summary: {
      ar: "ابحث عن صورة المنتج وارفعها برابط مباشر وثابت جاهز للصق في سلة وزد وشوبيفاي.",
      en: "Find a product image and host it on a stable direct link, ready for Salla, Zid and Shopify."
    },
    cover: "/media/lab/image-links.jpg",
    coverRatio: "portrait",
    accent: "#2f7df6",
    background: "#e9eef4",
    role: { ar: "فكرة، تصميم، وبناء", en: "Idea, design and build" },
    liveUrl: "https://sher-nine.vercel.app/",
    sortOrder: 6
  },
  {
    slug: "nitaaq-public-search",
    title: { ar: "نطاق | الباحث العام", en: "Nitaaq Public Search" },
    kind: "web-app",
    status: "live",
    summary: {
      ar: "أداة بحث عربية تجهّز لك روابط البحث في عدة منصات بضغطة، بدون حفظ أي بيانات.",
      en: "Arabic search tool that builds search links across several platforms in one click, storing nothing."
    },
    cover: "/media/lab/public-search.jpg",
    coverRatio: "portrait",
    accent: "#2e8b57",
    background: "#e2ece5",
    role: { ar: "فكرة، تصميم، وبناء", en: "Idea, design and build" },
    liveUrl: "https://nitaaqsearch.vercel.app/",
    sortOrder: 7
  },
  {
    slug: "rz-store",
    title: { ar: "متجر RZ", en: "RZ Store" },
    kind: "store",
    status: "live",
    summary: { ar: "متجر إلكتروني صمّمته وجهّزته.", en: "An online store I designed and set up." },
    cover: "/media/sites/website-rzstore.png",
    coverRatio: "landscape",
    accent: "#6d7dff",
    background: "#080822",
    liveUrl: "https://storerz.com/",
    featured: true,
    sortOrder: 8
  },
  {
    slug: "atyab-alghada",
    title: { ar: "أطياب الغادة", en: "Atyab Alghada" },
    kind: "store",
    status: "live",
    summary: { ar: "متجر إلكتروني صمّمته وجهّزته.", en: "An online store I designed and set up." },
    cover: "/media/sites/website-atyab.png",
    coverRatio: "landscape",
    accent: "#b8955a",
    background: "#f1ece3",
    liveUrl: "https://atyab-sa.com/",
    sortOrder: 9
  },
  {
    slug: "orima-group",
    title: { ar: "أوريما جروب", en: "ORIMA Group" },
    kind: "website",
    status: "live",
    summary: { ar: "موقع تعريفي صمّمته وبنيته.", en: "A company website I designed and built." },
    cover: "/media/sites/website-orima.png",
    coverRatio: "landscape",
    accent: "#c7af8a",
    background: "#efeee9",
    liveUrl: "https://orimagroup.com/ar",
    sortOrder: 10
  },
  {
    slug: "sahel-2031",
    title: { ar: "ساحل 2031", en: "Sahel 2031" },
    kind: "website",
    status: "live",
    summary: { ar: "موقع صمّمته وبنيته.", en: "A website I designed and built." },
    cover: "/media/sites/website-sahel.png",
    coverRatio: "landscape",
    accent: "#8a8a8a",
    background: "#f2f2f2",
    liveUrl: "https://sahel2031.twsaa.com/",
    sortOrder: 11
  }
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const stores = projects.filter((p) => p.kind === "store" || p.kind === "website");
export const labProjects = projects.filter((p) => p.kind !== "store" && p.kind !== "website");
