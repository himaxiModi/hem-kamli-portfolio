# Hem Kamli — Portfolio

Personal portfolio for Hem Kamli, Software Engineer (Ahmedabad). It's a single static page with scroll-driven 3D scenes built from HTML and CSS 3D transforms, animated with GSAP ScrollTrigger and smoothed with Lenis.

## Run locally

There's no build step. Serve the folder with any static server:

```bash
npx http-server . -p 5173 -c-1
```

Then open http://localhost:5173.

## Structure

```
index.html            page markup (all sections)
css/style.css         theme, layout, 3D scenes, responsive rules
js/main.js            scroll/pointer animation (GSAP + ScrollTrigger + Lenis)
assets/               portrait, résumé PDF, screenshots of the live builds
```

GSAP, ScrollTrigger and Lenis load from public CDNs. If motion can't run (reduced-motion is on, or a script fails to load), the page falls back to a readable static layout.

## Sections

Hero · About · Experience · Selected projects · Live builds · Stack · Credentials · Contact

## Deploy

The site is static, so it runs on any static host (Vercel, Netlify, GitHub Pages). Point the host at the repo root; there's no build command and the output directory is `/`.
