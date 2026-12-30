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
- The CV PDF says Sana'a University / Sana'a and an older phone number; the brief says Jeddah, a two-year diploma and 5+ years. The site follows the brief. The CV PDF should be updated.
- Projects named in the brief without public info (HIFZ, WASLA, NITAAQ CLIPS, JRD LIGHT, NITAAQ umbrella) are not on the site yet: they need a status, a link and a screenshot.
