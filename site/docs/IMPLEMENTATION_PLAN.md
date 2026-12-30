# Implementation

- Next.js 15 (App Router, static export), React 19, TypeScript, GSAP + ScrollTrigger, Lenis, three.js.
- Routes: `/`, `/work/`, `/work/[slug]/`, `/about/`, `/services/`, `/recruiter/`, `/contact/`, and the same under `/en/`. `/ar/*` redirects to `/*`.
- Two root layouts (route groups `(ar)` and `(en)`) so each language gets the right `lang`/`dir` in the HTML.
- Content in `src/content/`; copy in `src/i18n/dict.ts`.
- SEO: per-page title/description, canonical + hreflang, Open Graph, JSON-LD (Person + WebSite), `sitemap.xml`, `robots.txt`, custom bilingual 404.
- Deploy: `vercel.json` at the repo root builds `site/` and serves `site/out`.

## Adding a work
Add `[driveId, "عنوان", "English title"]` to the right list in `src/content/works.ts` (motion works go after the brand film). The file must be shared "anyone with the link".

## Adding a project
Add an entry to `src/content/projects.ts` and a screenshot under `public/media/`. Status must be one of live, in-development, prototype, concept, archived.
