# Performance report

Measured from the production build (`npm run build`), 30 Dec 2026:

- Home first-load JS: 183 kB (Next.js report). three.js is split into its own chunk (≈122 kB gzip) loaded only when the field starts, and never in STATIC quality.
- Other pages: 103–170 kB first-load JS.
- CSS: one file, 45 kB before gzip.
- Fonts: 9 WOFF2 files, 320 kB total, self-hosted, `display: swap`.
- The canvas stops rendering when idle or when the tab is hidden, caps pixel ratio per tier, and recovers from WebGL context loss.

Not measured yet: Lighthouse and real-device frame rates. The sandbox could not run Lighthouse or load Google Drive thumbnails, so check both on the preview link.
