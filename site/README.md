# Essam Hamood — The Creative Journey

Interactive portfolio of essam (عصام حمود / PABLO). Arabic first, English at `/en/`.

```bash
cd site
npm ci
npm run dev        # http://localhost:3000
npm run build      # static export in site/out
npm run typecheck
```

- Content: `src/content/` (works, projects, services, skills, journey, profile).
- Copy: `src/i18n/dict.ts`.
- Home experience: `src/experience/` (scenes, choreography, three.js field).
- Docs: `docs/` (analysis, creative direction, design system, storyboard, motion, sound, assets, implementation, performance, QA).

Deploys through `vercel.json` at the repo root.
