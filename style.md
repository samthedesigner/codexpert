# style.md — CodExpert design system

Mood: premium, corporate, modern, technical. Dark-first with confident blue accents. Lots of space, big type, precise motion.

## Colors (tokens in `_tokens.scss`)
| Token | Value | Use |
|---|---|---|
| `--color-black` | `#111111` | Main dark background, text on light |
| `--color-blue` | `#3B82F6` | Accent, links, buttons, highlights |
| `--color-gray` | `#6B7280` | Secondary text, borders, muted UI |
| `--color-white` | `#FFFFFF` | Text on dark, light sections |
| `--color-service-card-active` | `#EBF4FF` | Centered active service card |

Allowed derived shades (only these):
- `--color-surface`: `#1A1A1A` (cards on black)
- `--color-border`: `rgba(255,255,255,0.12)` on dark, `rgba(17,17,17,0.12)` on light
- `--color-blue-hover`: `#2563EB`
- `--color-blue-glow`: `rgba(59,130,246,0.35)` (glows, Three.js accents)
- `--color-light`: `#F5F6F8` (light section background)
- `--color-service-card-active`: `#EBF4FF` (active service card only)

Rules: black dominates, blue is used sparingly (one accent per view), gray is for supporting text. Text contrast must meet WCAG AA. No gradients except a subtle blue glow behind the hero.

## Typography
- Font: **Inter** (fallback: Poppins, Arial, sans-serif).
- Weights: 400 body, 500 headings and UI. Avoid bold 700.
- Fluid scale (`clamp`):
  - Display: `clamp(3rem, 8vw, 9rem)`, line-height 1.0, letter-spacing -0.03em
  - H1: `clamp(2.5rem, 6vw, 6rem)`
  - H2: `clamp(2rem, 4vw, 4rem)`
  - H3: `clamp(1.25rem, 2vw, 1.75rem)`
  - Body: `1rem` to `1.125rem`, line-height 1.6
  - Small / tagline: `0.75rem`, letter-spacing 0.2em, sentence case
- Wordmark: `<` and `/>` in white (or black on light), `Cod` same, `Expert` in blue `#3B82F6`, weight 500.

## Layout
- `.container`: `max-width: 1920px; margin-inline: auto; padding-inline: clamp(1.25rem, 5vw, 6rem);`
- Sections are full-width with their own background; content is inside `.container`.
- 12-column grid, gap `clamp(1rem, 2vw, 2rem)`.
- Spacing scale (8px base): 4, 8, 16, 24, 32, 48, 64, 96, 128, 192. Section and footer padding: `clamp(2.5rem, 6vw, 6rem)` top and bottom. Page-hero and homepage-hero outer spacing is halved; the homepage hero retains its `100dvh` minimum height.
- Breakpoints: 480, 768, 1024, 1440, 1920.

## Shape and effects
- Radius: 8px (UI), 16px (cards), 999px (pills).
- Borders: 1px `--color-border`. No heavy shadows. Hover uses border-color or a soft blue glow.
- Code motif: use `<` `/>` `{ }` characters as small decorative accents (section labels like `<Services/>`).

## Components
- **Header:** fixed, transparent over hero, blurred dark on scroll. Wordmark left, links center or right, "Start a project" button.
- **Button:** primary (blue fill, white text, hover blue-hover + arrow slides), secondary (1px outline). Height 48-56px, radius 999px. Magnetic hover on desktop only.
- **Section label:** small mono-style tag, e.g. `<Services/>`, gray with blue brackets.
- **Service card:** 16px radius, number, title, one-line description, arrow. The homepage carousel spans the viewport and loops infinitely with even spacing. Its centered active card has a light-blue tint and a bottom-aligned 3D enlargement. Hover: lift 4px, border turns blue.
- **Work card:** large image, title, category tags, reveal on hover.
- **Footer:** big wordmark, services list, contact, small print.
- **Cursor (desktop):** small blue dot follower, grows on interactive elements. Hidden on touch devices.

## Motion
- Easing: `power3.out` for entrances, `power2.inOut` for transitions, `expo.out` for large reveals.
- Durations: micro 0.2-0.3s, entrances 0.6-1s, hero intro 1.2-1.6s. Stagger 0.05-0.12s.
- Patterns: line-by-line headline reveal (SplitText), fade-up on scroll, image mask reveal, pinned horizontal scroll for Work, subtle parallax, number counters, marquee of services.
- Smooth scroll with Lenis, synced to the GSAP ticker and ScrollTrigger.
- Three.js hero: slow-moving particle or wireframe field in blue and gray on black, reacts gently to mouse, never covers text readability.
- Rule: motion supports hierarchy. One hero moment per screen, not everywhere. Respect `prefers-reduced-motion`.

## Imagery
- Use SVG, CSS, and Three.js visuals first. Free stock only from Unsplash or Pexels when needed, color-graded to black/blue/gray.
- No clip-art, no generic stock handshakes.

## Voice
- Confident, clear, short sentences. Outcomes over buzzwords. Example: "We build fast, search-ready websites and apps."
