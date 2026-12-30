# PJ Workspace — Agency Website (`pjworkspace.online`)

A clean, crisp, multi-page agency website built with **HTML5, CSS3, Vanilla JS, and GSAP 3.12 + ScrollTrigger CDN** — zero build tools required, ready to deploy directly to **GitHub Pages**.

## Pages Included
- `index.html` — Home (Hero with interactive draggable canvas badges, Services Preview, 3-Step Timeline, Featured Work, CTA Banner)
- `services.html` — Services (4 detailed alternating breakdown blocks + FAQ Accordion)
- `portfolio.html` — Portfolio (Filterable tabs with cursor-snap rearrange animation + Lightbox Modal)
- `about.html` — About (Mission, Brand Logo Showcase, 3 Pillars, Tools & Tech Stack grid)
- `contact.html` — Contact (Dark teal info card with one-click copy, WhatsApp + Email inquiry form, embedded Google Maps preview)

## Assets Folder (`./assets/`)

Your original `assets/pj-logo.png.png` (3.95 MB, double extension, large transparent margins) was left untouched. Two crisp, tightly cropped, web-optimized transparent PNGs were generated from it:

| File | Purpose |
| --- | --- |
| `./assets/pj-logo.png` | Cropped full logo (680×470, ~108 KB) used in the favicon, dark teal footer (inverted white), and About page showcase. |
| `./assets/pj-mark.png` | Cropped hexagon monogram (256×256, ~37 KB) used alongside crisp HTML typography in the sticky navbar. |

> **Optional cleanup:** You can delete `assets/pj-logo.png.png` before pushing to GitHub so your repo stays lightweight.

### Portfolio Folders (`./assets/portfolio/`)

Your real work is wired into `portfolio.html` (16 total items) and `index.html` (4 featured highlights):
- `./assets/portfolio/logos/` — 2 logo designs (`logo-01.jpeg`, `logo-02.jpeg`)
- `./assets/portfolio/banners/` — 2 ultra-wide bilingual exhibition banners (`banner-01.jpeg`, `banner-02.jpeg`)
- `./assets/portfolio/posters/` — 12 product, offer & hospitality posters (`Poster 1.jpeg` – `Poster 12.jpeg`)

> Note: Spaces in poster filenames are URL-encoded as `%20` in HTML (`Poster%201.jpeg`) for clean GitHub Pages compatibility. The older placeholder `.svg` files can be removed anytime if you no longer need them.

## Signature Animation: Floating Graphic Designer Cursor
- Implemented in `js/cursor-fx.js` using **GSAP + ScrollTrigger** (`transform` and `opacity` only for 60fps).
- Desktop devices see the floating **Ghost Designer Cursor** (`"Dragging..."`, `"Aligning..."`, `"Snap!"`, `"Live"`, `"Edit"`) glide to sections, show a dashed teal bounding box with 4 corner resize squares, drag items into exact alignment, and fade the box out cleanly.
- Hero artboard includes 4 **user-draggable floating badges** (`Meta Ads`, `UI/UX`, `E-Commerce`, `Web Dev`) with a **Reset Canvas** button.
- Touch/mobile devices and users with `prefers-reduced-motion` automatically switch to crisp, lightweight slide-in reveals.

## Deploying to GitHub Pages (`pjworkspace.online`)
1. Create a new GitHub repository (e.g., `pj-workspace-site`).
2. Push all files from this folder to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Launch PJ Workspace website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` / `/ (root)` → Click **Save**.
4. Because `CNAME` (`pjworkspace.online`) is already included, GitHub Pages will automatically pick up your custom domain. Make sure your DNS records at your domain registrar point to GitHub Pages:
   - `A` records for `@`:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - `CNAME` record for `www` → `<your-username>.github.io`
5. Enable **Enforce HTTPS** once the certificate finishes provisioning.

## Preview Locally
Simply double-click `index.html` to open it in any browser, or serve it with:
```bash
python -m http.server 8000
```
and visit `http://localhost:8000`.
