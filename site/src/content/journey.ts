import type { L10n } from "./types";

/**
 * Thematic order, no invented dates. The only dated fact is freelance work since 2020 (from the CV).
 */
export const journey: { tag: string; title: L10n; text: L10n }[] = [
  {
    tag: "01",
    title: { ar: "تعلّم التصميم", en: "Learning design" },
    text: { ar: "أربع سنوات في جامعة صنعاء، قسم الحاسب الآلي تخصص جرافكس: اللون، الخط، والمساحة.", en: "Four years at Sana'a University, Computer Department, Graphics major: colour, type and space." }
  },
  {
    tag: "2020",
    title: { ar: "التصميم التجاري", en: "Commercial design" },
    text: { ar: "بداية العمل الحر: هويات وإعلانات ومحتوى لعملاء في مجالات مختلفة.", en: "Freelance begins: identities, ads and content for clients across industries." }
  },
  {
    tag: "03",
    title: { ar: "الموشن والمونتاج", en: "Motion & editing" },
    text: { ar: "التصميم صار يتحرك: إعلانات وريلز وأفلام علامات.", en: "Design starts to move: ads, reels and brand films." }
  },
  {
    tag: "04",
    title: { ar: "التجارة الإلكترونية", en: "E-commerce" },
    text: { ar: "تصميم وتجهيز متاجر على سلة وزد وترنديول.", en: "Designing and setting up stores on Salla, Zid and Trendyol." }
  },
  {
    tag: "05",
    title: { ar: "المواقع والتطبيقات", en: "Websites & apps" },
    text: { ar: "من الواجهة إلى الكود: مواقع وأدوات وبرامج تشتغل.", en: "From interface to code: websites, tools and working software." }
  },
  {
    tag: "06",
    title: { ar: "المنتجات الرقمية والذكاء الاصطناعي", en: "Digital products & AI" },
    text: { ar: "منتجات كاملة أبنيها مع الذكاء الاصطناعي بالفايب كودينج.", en: "Complete products built with AI through vibe coding." }
  }
];
