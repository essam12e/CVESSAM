# Motion system

- Tokens in `src/animations/tokens.ts`, mirrored as CSS variables: eases `power3.out`, `power4.inOut`, `expo.out`, `back.out(1.15)`; durations micro 0.18s, button 0.28s, text 0.7s, title 1s, transition 1.3s.
- Lenis drives smooth scroll on the GSAP ticker; every scroll animation is a ScrollTrigger inside one `gsap.context` (`src/experience/choreography.ts`) so one `revert()` cleans everything.
- Scene shape: anticipation → main element → secondary elements → hold to read → exit.
- The particle field (`src/experience/field.ts`, three.js) morphs between shapes on the GPU. The shape is a pure function of scroll position, so jumping anywhere lands on the right shape.
- Quality tiers: HIGH 9000 particles / MEDIUM 5200 / LOW 2400 / STATIC (no canvas, no pinning). Chosen from reduced motion, Save-Data, WebGL support, cores, memory and screen size; the user can switch at the bottom of the page and it is remembered.
- `prefers-reduced-motion` starts in STATIC and turns off view transitions and CSS loops.
- Project covers use cross-document View Transitions where the browser supports them.
