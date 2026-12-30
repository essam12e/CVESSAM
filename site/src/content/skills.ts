import type { L10n } from "./types";

export interface SkillGroup {
  id: "design" | "motion" | "dev" | "ai";
  title: L10n;
  color: string;
  tools: { name: string; href?: string }[];
}

/** Tools essam listed himself in the Dec 2026 brief, plus those on his CV. Each links to real work where one exists. */
export const skillGroups: SkillGroup[] = [
  {
    id: "design",
    title: { ar: "التصميم", en: "Design" },
    color: "#F5F4EF",
    tools: [
      { name: "Photoshop", href: "/work/?f=design" },
      { name: "Illustrator", href: "/work/?f=design" },
      { name: "InDesign" },
      { name: "Figma" },
      { name: "Branding", href: "/work/?f=design" },
      { name: "UI/UX Design", href: "/work/jaddid/" }
    ]
  },
  {
    id: "motion",
    title: { ar: "الموشن", en: "Motion" },
    color: "#8257FF",
    tools: [
      { name: "After Effects", href: "/work/?f=motion" },
      { name: "Premiere Pro", href: "/work/?f=video" },
      { name: "Blender" },
      { name: "Motion Graphics", href: "/work/?f=motion" },
      { name: "Video Editing", href: "/work/?f=video" }
    ]
  },
  {
    id: "dev",
    title: { ar: "التطوير", en: "Development" },
    color: "#4DC9FF",
    tools: [
      { name: "HTML" },
      { name: "CSS" },
      { name: "JavaScript" },
      { name: "TypeScript" },
      { name: "React" },
      { name: "Next.js" },
      { name: "Flutter" },
      { name: "GitHub" },
      { name: "Supabase" },
      { name: "Salla · Zid · Trendyol", href: "/work/rz-store/" }
    ]
  },
  {
    id: "ai",
    title: { ar: "الذكاء الاصطناعي", en: "AI" },
    color: "#A1A1AA",
    tools: [
      { name: "Claude" },
      { name: "ChatGPT" },
      { name: "Codex" },
      { name: "ElevenLabs" },
      { name: "Midjourney" },
      { name: "AI Workflows" },
      { name: "Vibe Coding", href: "/work/trend-box/" }
    ]
  }
];
