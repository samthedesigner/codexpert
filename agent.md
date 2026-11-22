# agent.md — CodExpert website rules

Read this file and `style.md` before every task. If a request conflicts with them, say so before coding.

## Project
- Marketing website for **CodExpert**, a digital agency. Brand wordmark: `<CodExpert/>`, tagline "Digital Agency".
- Pages at launch: Home, Services, Work, About, Contact.
- No backend. Static site only.

## Services (single source of truth: `src/data/services.json`)
Web Development, Custom Theme Development, Headless Development, Custom Checkout & Third-party App Integration, Data Migration, Custom Apps/Plugins, Site Optimization, ADS Compliance, Web/Mobile App, SEO/AEO/AGO Optimization, Digital Marketing.
- Services will change. Never hard-code a service in HTML. Render from the JSON file (build-time templating), so output stays static and crawlable.

## Stack (free only, no paid tools or APIs)
- Vite (vanilla, multi-page), HTML, SCSS (Sass), vanilla JS (ES modules).
- GSAP (+ ScrollTrigger, SplitText), Lenis for smooth scroll, Three.js for the hero.
- vite-plugin-handlebars for shared header/footer partials and JSON loops.
- Fonts: Inter via Google Fonts. Icons: Tabler or Lucide (SVG).
- Do not add any other dependency without asking.

## Folder structure
```
/index.html, services.html, work.html, about.html, contact.html
/src/partials/        header.html, footer.html, section partials
/src/data/            services.json, work.json
/src/scss/            _tokens.scss, _base.scss, _layout.scss, components/, pages/, main.scss
/src/js/              main.js, smooth-scroll.js, animations/, three/hero.js
/public/              images, favicon, robots.txt, sitemap.xml
```

## Layout rule (important)
- Backgrounds are full-bleed (100% screen width).
- Content sits inside `.container`: `max-width: 1920px`, centered, with fluid side padding.
- Never set a max-width on a section element itself.

## Coding rules
- Mobile-first, responsive from 360px to 2560px.
- BEM class names. No inline styles. No `!important`.
- All colors, spacing, fonts, radii come from SCSS tokens in `style.md`. No hard-coded hex values outside `_tokens.scss`.
- Semantic HTML, one `h1` per page, alt text on images, visible focus states.
- Respect `prefers-reduced-motion`: disable or simplify every animation.
- Animate only `transform` and `opacity`. Kill ScrollTrigger and Three.js instances on cleanup.
- Three.js: lazy-load, cap pixel ratio at 2, pause when off-screen, provide a static fallback on mobile or low-power devices.
- Performance targets: Lighthouse 90+ on Performance, Accessibility, Best Practices, SEO.
- Keep files small and readable. Comment only non-obvious logic.

## Workflow rules
1. Do one task per prompt. Do not touch files outside the task.
2. Before coding, state a short plan (3-6 lines). After coding, list files changed.
3. Run `npm run build` and fix errors before saying "done".
4. Never invent content, client names, stats or testimonials. Use clearly marked placeholders.
5. Use inspiration (Awwwards, Mobbin free tier) for patterns only. Never copy layouts, text or assets.
6. Ask before changing the tech stack, folder structure or `style.md`.
7. Suggest a Git commit message at the end of each task.

## Definition of done
- Matches `style.md`, builds without errors, works at 360px, 768px, 1440px and 1920px+, passes the reduced-motion check, and no console errors.
