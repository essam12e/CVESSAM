export type Locale = "ar" | "en";
export type L10n = { ar: string; en: string };

export type WorkCategory = "motion" | "design" | "video";

export interface Work {
  id: string; // Google Drive file id
  category: WorkCategory;
  title: L10n;
}

export type ProjectStatus = "live" | "in-development" | "prototype" | "concept" | "archived";
export type ProjectKind = "web-app" | "desktop-app" | "extension" | "website" | "store";

export interface Project {
  slug: string;
  title: L10n;
  kind: ProjectKind;
  status: ProjectStatus;
  summary: L10n;
  cover: string; // path under /public
  coverRatio: "portrait" | "landscape";
  accent: string;
  background: string;
  role?: L10n;
  technologies?: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  sortOrder: number;
  /** Optional case-study fields: hidden when empty. */
  challenge?: L10n;
  solution?: L10n;
  results?: L10n;
}
