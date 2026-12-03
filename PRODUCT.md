# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two co-equal audiences:
- **Professional peers and recruiters** in actuarial science, data science, and software development evaluating Benjamin Minko's quantitative rigor, master's thesis on contextual Bayesian mortality stacking, and engineering craft, then initiating contact (email or LinkedIn).
- **Friends, students, and curious visitors** exploring interactive mini-apps (starting with PipStudio for learning Forex step by step), reading notes, and faith reflections.

## Product Purpose

Benjamin Minko's personal portfolio (`benjaminminko.com`) brings together his actuarial research, web and AI applications, book notes, and Christian faith under one roof. Success means a visitor immediately grasps the dual identity—quantitative rigor and creative personal exploration—can open or inspect any project, browse by thematic section, use PipStudio seamlessly, and reach out effortlessly.

## Positioning

Unlike a generic developer résumé or a static academic homepage, this portfolio pairs serious stochastic modeling (Belgian mortality data 1970–2024, R/Stan Bayesian stacking) with hand-crafted, zero-framework interactive web applications (Canvas HD charts, Monte Carlo risk simulators, document/Bible readers) and an openly personal notebook of readings and faith.

## Operating Context

- Multi-view static-first web site built with vanilla HTML, CSS, JavaScript, and a Python static generator (`build.py`, `rubriques.py`, `server.py`), deployed on Vercel with live project syncing from Supabase (`projects` table).
- Views in scope:
  - Main homepage (`index.html`): hero with portrait, projects catalog with category filters, thematic rubrics hub, About section (including faith note), Notebook accordion (`Le carnet`), Contact section, and dialogs (read-only PDF study viewer, full-chapter Bible reader LSG 1910 / PDV 2017, instant `Ctrl+K` search palette, full-image lightbox).
  - Six generated rubric pages (`rubriques/tous-les-projets.html`, `sciences-actuarielles.html`, `developpement-web.html`, `intelligence-artificielle.html`, `lectures.html`, `foi-bible.html`).
  - Three paused "En chantier" holding pages (`verbum.html`, `lectio.html`, `planificateur.html`) whose apps remain listed on the portfolio with full descriptions and "Dans les coulisses" details while direct access is paused.
  - Interactive Forex learning application (`pipstudio.html`, `pipstudio.css`, `pipstudio.js`): 7 guided lessons, interactive Canvas HD chart & indicator labs, 12 chart patterns, 2 trading plans, position-sizing calculator, 8 simulated trading scenarios, and glossary.
  - Administration studio (`admin.html`, `admin.css`, `admin.js`): authenticated CMS for managing publications across desktop and mobile with Supabase synchronization.
- Must support both light and dark modes (`data-theme` synced via `localStorage` key `bm_theme`) and responsive viewports from `320px` mobile to `1440px+` desktop.

## Capabilities and Constraints

- **Preserve 100% of existing copy, factual claims, projects, and working functionality** across all views (Supabase live sync, KaTeX math rendering, filters, `Ctrl+K` search, PDF reader, Bible reader, image lightbox, PipStudio lessons/charts/simulators, paused-app protection, and Admin Studio CRUD/auth).
- **Zero build framework**: plain HTML/CSS/vanilla JS plus Python static generation (`python build.py`).
- **Paused applications**: Verbum, Lectio, and Rythme must remain visible in the catalog with full descriptions and expandable details, clearly marked "En chantier" and non-clickable, with holding pages at their routes.

## Brand Commitments

- Name: **Benjamin Minko** (`bm.` monogram), personal voice in French (`fr`), calm, sincere, intellectually curious, grounded in both actuarial science and Christian faith.
- Real portrait photography (`benjamin-portrait.jpg`) and real project visuals (`uploads/pipstudio-hero.jpg`, `uploads/rythme-planner.jpg`, `uploads/lectio-hero.jpg`, `uploads/verbum-hero.jpg`, plus Supabase-hosted thesis/book visuals).

## Evidence on Hand

- Master's thesis (*Mémoire*): hierarchical contextual Bayesian stacking across 5 stochastic mortality models applied to Belgian mortality data (1970–2024), R & Stan, GitHub repository and read-only PDF viewer.
- Interactive application **PipStudio**: 7 guided Forex lessons, Canvas HD charts, technical indicators, 12 chart patterns, 2 trading plans, risk calculator, 8 scenarios.
- Three showcased projects currently paused ("En chantier"): **Rythme**, **Lectio**, **Verbum**.
- Book reading note (*Restaurez votre âme et enclenchez le changement !* by Jacques Mbalanda).
- Contact channels: `minkojunior400@gmail.com` and LinkedIn (`linkedin.com/in/benjaminminko`).
- No client testimonials, commercial pricing, or third-party awards exist; none may be fabricated.

## Product Principles

- **Dual-audience clarity**: a recruiter scanning for quantitative rigor and a friend exploring an interactive app should both find their path within seconds.
- **Content and craft first**: real projects, interactive tools, and honest writing lead; never hide substance behind decorative fluff or fake metrics.
- **Systemic coherence across every view**: homepage, rubrics, PipStudio, paused pages, and Admin Studio belong to one unmistakable visual world while adapting density to each view's job.
- **Zero-dependency durability**: crisp performance, accessible keyboard/screen-reader flows, clean dark/light switching, and rock-solid responsiveness from 320px to 1440px+.

## Accessibility & Inclusion

- Semantic HTML landmarks, skip link, visible keyboard focus indicators, WCAG AA contrast (`>= 4.5:1` body, `>= 3:1` large text), `44px` minimum touch targets on mobile, `prefers-reduced-motion` compliance, and clear ARIA states on modals, tabs, and filters.
