import type { L10n } from "./types";

export const SITE_URL = "https://essamhamood.vercel.app";
export const CAREER_START = 2020;

/** Set to false to hide the "available for work" badge everywhere. */
export const AVAILABLE_FOR_WORK = true;

export const profile = {
  name: { ar: "عصام حمود", en: "Essam Hamood" } as L10n,
  title: { ar: "مصمم ومطوّر تجارب رقمية", en: "Creative Designer & Developer" } as L10n,
  roles: {
    ar: "مصمم جرافيك · مصمم موشن · مصمم متاجر إلكترونية · مطوّر إبداعي · صانع منتجات رقمية",
    en: "Graphic Designer · Motion Designer · E-Commerce Designer · Creative Developer · Digital Product Creator"
  } as L10n,
  location: { ar: "جدة، المملكة العربية السعودية", en: "Jeddah, Saudi Arabia" } as L10n,
  education: { ar: "جامعة صنعاء — قسم الحاسب الآلي، تخصص جرافكس (4 سنوات)", en: "Sana'a University — Computer Department, Graphics major (4 years)" } as L10n,
  languages: { ar: "العربية، الإنجليزية", en: "Arabic, English" } as L10n,
  alias: { ar: "بابلو", en: "PABLO" } as L10n,
  photo: "/brand/profile.webp",
  photoCutout: "/brand/profile-cutout.webp",
  cv: "/docs/Essam-Hamood-Abdo-CV.pdf",
  contact: {
    email: "essamalhttami9@gmail.com",
    whatsapp: "https://wa.me/966531098278",
    phone: "+966 53 109 8278",
    behance: "https://www.behance.net/Essam_ALhttami"
  }
};

export const yearsOfExperience = () => Math.max(5, new Date().getFullYear() - CAREER_START);
