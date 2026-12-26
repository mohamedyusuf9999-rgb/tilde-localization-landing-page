# Tilde — Localization Studio Landing Page (UI Concept)

A responsive, editorial-style landing page concept for **Tilde**, a fictional full-service localization and transcreation studio. Built with semantic HTML5, modern CSS, and vanilla JavaScript with zero external dependencies.

> **Note:** This is a front-end UI/UX concept and static showcase. Brand names, client testimonials, metrics, and contact details are placeholder content, and the contact form simulates submission client-side without a backend endpoint.

## Features

- **Interactive Localization Preview:** Switch between English source copy and localized Spanish (`ES`), Japanese (`JA`), Arabic (`AR`, with full RTL layout support), and French (`FR`) previews—including cultural notes, keyboard navigation (`Arrow` keys, `Home`, `End`), and automatic rotation that pauses on hover, focus, or reduced-motion settings.
- **Accessible Navigation:** Sticky glassmorphic header on scroll, skip-to-content link, and an accessible mobile drawer menu with focus trapping and `Escape` key handling.
- **Editorial Bento Grid & Case Studies:** Custom CSS layouts showcasing service pillars, language coverage marquees, process steps, and selected localization case studies.
- **Interactive Components:** Accessible client testimonial carousel, single-open FAQ accordion, and client-side form validation with submission confirmation state.
- **Responsive & Motion-Aware:** Fluid typography (`clamp()`), responsive breakpoints down to `340px`, and full `prefers-reduced-motion` support.

## Project Structure

```text
├── index.html   # Semantic markup, inline SVG sprite icons, and structured data
├── styles.css   # Custom design tokens, grid/flex layouts, animations, and responsive rules
├── script.js    # Interactive locale switcher, carousel, accordion, mobile menu, and form logic
└── README.md    # Project documentation