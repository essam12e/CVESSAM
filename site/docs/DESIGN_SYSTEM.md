# Design system

Source of truth: `src/styles/globals.css` (tokens + shared components) and `src/styles/experience.css` (scenes).

| Token | Value |
|---|---|
| `--black` / `--black-2` | #08090B / #101114 |
| `--ivory` | #F5F4EF |
| `--purple` | #8257FF |
| `--cyan` | #4DC9FF |
| `--silver` / `--graphite` | #A1A1AA / #26272B |

**Type** (self-hosted WOFF2, Arabic and Latin as separate faces so neither shadows the other):
- Display: Alexandria 300/600/800
- Body: IBM Plex Sans Arabic 400/500/600
- Technical labels: JetBrains Mono 400/600

Arabic text is animated word by word, never letter by letter, so letters stay joined.

**Components:** `.btn` (solid / purple / ghost), `.chip`, `.status` (live, in development, prototype, concept, archived), header, drawer, command palette (Ctrl/Cmd+K), custom cursor (fine pointers only), gallery (masonry/list), player, project hero, project cards, recruiter sheet.
