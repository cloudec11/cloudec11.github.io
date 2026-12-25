# eric-chen.ca

My personal site: projects, experience and contact. Live at [eric-chen.ca](https://eric-chen.ca).

It's a single static page with plain HTML, CSS and JavaScript. There's no framework and no build step, and GitHub Pages serves it straight from `main`.

## Run it locally

Any static file server works. For example:

```bash
npx http-server . -p 5180 -c-1
```

Then open http://localhost:5180.

## Layout

```
index.html              the whole page
assets/site.css         styles and the five colour schemes (Jost for text, Audiowide for the name, Geist Mono for code)
assets/site.js          scroll reveals, Signal case study, project panels and apertures, counters, copy-email
assets/theme.js         colour scheme picker in the nav (Paper, Night, Slate, Terminal, Blueprint)
assets/i18n.js          language picker; assets/lang/fr.js and zh.js hold the translations
assets/hero.js          the name builds itself from code characters, then its letters lift toward the cursor
assets/field.js         "nearest neighbours" skill map under the name (the cursor is the search query)
assets/sdlc.js          plan-to-shipped film of my projects; plays by itself once it is on screen
assets/img/             project screenshots
assets/og.png           social share image (1200x630)
assets/favicon.svg      site icon; apple-touch-icon.png is rendered from it
drafts/og/              HTML sources for og.png and apple-touch-icon.png
drafts/raw/             original screenshots the images in assets/img/ were made from
drafts/art/             source for the drawn project images (Qwen, OpenPod latency, CSUS)
CNAME                   custom domain for GitHub Pages
```

## Notes

- **Motion.** Sections reveal as you scroll and replay when you scroll back past them.
- **Signal case study.** On wide screens the Signal section pins in place while its steps play through, with faint code scrolling behind it.
- **Colour schemes.** Pick one from the swatch in the nav; the choice is saved in the browser. With nothing saved, a device in dark mode starts on Night. All colours are tokens at the top of `assets/site.css`, one block per scheme.
- **Languages.** English, French and Simplified Chinese, picked in the nav and saved in the browser; `?lang=fr` or `?lang=zh` links straight to one. English lives in `index.html` and each translation is matched to its English text, so after rewording something in `index.html`, update that line in `assets/lang/fr.js` and `assets/lang/zh.js` too. Text with no match stays in English.
- **Project panels.** Each project row expands into a larger panel with steps and a screenshot viewer. To change a project, edit its row in `index.html`: the steps, stack line and frames live in its `.proj-case` block. On phones and tablets the expand control sits under the row's picture and the panel opens right there. Closing a panel plays out (the steps fade, then it folds away) rather than snapping shut.
- **Without JavaScript.** The page still works without JavaScript: every panel shows open, and the email buttons fall back to `mailto:` links.

## Updating the share image

`assets/og.png` and `assets/apple-touch-icon.png` are screenshots of the pages in `drafts/og/`. After editing those pages, re-render them with headless Chrome or Edge:

```bash
msedge --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=8000 --screenshot=assets/og.png drafts/og/og.html
```

For the touch icon, use `--window-size=180,180` and `drafts/og/icon.html`.

## Deploying

GitHub Actions (`.github/workflows/deploy.yml`) handles CI/CD:

- **On every push and pull request** it assembles the site (everything except `drafts/` and repo files), validates the HTML, checks for broken links and runs Lighthouse against the budgets in `.github/lighthouserc.json`.
- **On a push to `main`** it deploys to GitHub Pages, but only if every check passed. Pull requests are tested and never deployed.

`CNAME` points the site at eric-chen.ca. In the repo settings, Pages must use **GitHub Actions** as its source.
