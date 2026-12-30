import type { L10n, WorkCategory } from "./types";

export interface Service {
  id: string;
  title: L10n;
  line: L10n;
  /** Where real examples live: a work category in the gallery or project slugs. */
  workCategory?: WorkCategory;
  projectSlugs?: string[];
  showcaseWork?: string; // Drive id used as the visual
  showcaseImage?: string; // local image used as the visual
}

export const services: Service[] = [
  {
    id: "identity",
    title: { ar: "الهويات والشعارات", en: "Identity & Logos" },
    line: { ar: "علامة واضحة تنحفظ من أول نظرة، بكل تطبيقاتها.", en: "A clear mark people remember, with every application it needs." },
    workCategory: "design",
    showcaseWork: "1xTWKt6uSJnAWX6SWa3phgrbNPftAyx56"
  },
  {
    id: "ads",
    title: { ar: "الإعلانات والسوشيال", en: "Ads & Social Content" },
    line: { ar: "بنرات ومنشورات وحملات بإيقاع واحد على كل المنصات.", en: "Banners, posts and campaigns with one rhythm across platforms." },
    workCategory: "design",
    showcaseWork: "1w8V5RKlrS6uwrXCQqIcJCYP3uVz8WARh"
  },
  {
    id: "motion",
    title: { ar: "الموشن جرافيك", en: "Motion Graphics" },
    line: { ar: "إعلانات متحركة وريلز تشرح فكرتك في ثواني.", en: "Animated ads and reels that explain your idea in seconds." },
    workCategory: "motion",
    showcaseWork: "1ezRal0ioC-aDM--e6ONM9kz0--oSj37s"
  },
  {
    id: "editing",
    title: { ar: "المونتاج", en: "Video Editing" },
    line: { ar: "قص وإيقاع وألوان تخلي المقطع يتشاف للآخر.", en: "Cuts, pacing and colour that keep people watching to the end." },
    workCategory: "video",
    showcaseWork: "1TN4TJXVXe3fzGkg40umQDJa_cJA7ywmQ"
  },
  {
    id: "stores",
    title: { ar: "تصميم وتطوير المتاجر", en: "Store Design & Build" },
    line: { ar: "متاجر على سلة وزد وترنديول، من التصميم إلى رفع المنتجات.", en: "Stores on Salla, Zid and Trendyol, from design to product upload." },
    projectSlugs: ["rz-store", "atyab-alghada"],
    showcaseImage: "/media/sites/website-rzstore.png"
  },
  {
    id: "web",
    title: { ar: "الواجهات والمواقع", en: "Interfaces & Websites" },
    line: { ar: "مواقع سريعة وواضحة بتجربة مستخدم مدروسة.", en: "Fast, clear websites with considered user experience." },
    projectSlugs: ["orima-group", "sahel-2031"],
    showcaseImage: "/media/sites/website-orima.png"
  },
  {
    id: "apps",
    title: { ar: "تطبيقات بالفايب كودينج", en: "Apps with Vibe Coding" },
    line: { ar: "من الفكرة إلى نسخة تشتغل تقدر تجربها.", en: "From an idea to a working version you can try." },
    projectSlugs: ["jaddid", "trend-box", "ratbha"],
    showcaseImage: "/media/lab/jaddid.jpg"
  },
  {
    id: "tools",
    title: { ar: "الأدوات الرقمية والأتمتة", en: "Digital Tools & Automation" },
    line: { ar: "أدوات صغيرة توفر ساعات من الشغل المتكرر.", en: "Small tools that save hours of repetitive work." },
    projectSlugs: ["nitaaq-save-numbers", "nitaaq-image-links", "nitaaq-public-search", "nitaaq-map"],
    showcaseImage: "/media/lab/save-numbers.jpg"
  }
];
