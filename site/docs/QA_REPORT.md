# QA report

What was actually run (30 Dec 2026):

- `tsc --noEmit`: no errors. `next build`: succeeds (39 generated routes, including both languages and 11 project pages each).
- Playwright, headless Chromium with software WebGL, home page scrolled end to end in 22 steps at 1440×900 and 390×844, plus every inner page at 1440×900 and the English home: no console errors, no horizontal overflow.
- STATIC quality checked: no canvas, content readable.

Fixed during QA: missing word spaces in animated Arabic lines, dots under Arabic letters clipped by the reveal mask, wrong field shape after jumping (pin order), ivory chapter not switching, overlapping lines in the pixel scene, clipped journey header on mobile, rotated tool labels, 3D monitor covering the copy.

Not tested here: Safari/Firefox, real phones, screen readers, Drive thumbnails/players (Drive is blocked in the sandbox). These need a pass on the preview link.
