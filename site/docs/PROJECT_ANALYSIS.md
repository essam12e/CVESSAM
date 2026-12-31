# Project analysis

## The site before this rebuild
- Static HTML/CSS/JS at the repo root (`index.html`, `styles.css`, `script.js`, `cv.html`), deployed by Vercel from `main` to essamhamood.vercel.app.
- Content: 49 motion works, 6 designs and 11 videos hosted on Google Drive (thumbnails + preview iframes), 7 "lab" projects with phone screenshots, 4 store/website projects with desktop screenshots, CV PDF, profile photo, PABLO logo.
- An hourly job adds new public Drive files to `script.js`.

## What was kept
- Every work ID, title and project link, moved into typed content files (`src/content/*`).
- All real images under `public/` (lab screenshots, site screenshots, brand, CV).
- Drive stays the host for videos: nothing was re-encoded or re-uploaded.

## Facts that need essam's confirmation
- Education follows the CV essam uploaded on 31 Dec 2026 (Sana'a University, Computer Department, Graphics major, 4 years), as he asked. Location follows the brief (Jeddah).
- Projects named in the brief without public info (HIFZ, WASLA, NITAAQ CLIPS, JRD LIGHT, NITAAQ umbrella) are not on the site yet: they need a status, a link and a screenshot.
