# John Paulo Moral — Portfolio

A one-page portfolio: plain HTML, CSS and JavaScript. No build step, no frameworks.

## Open it in VS Code

1. Unzip `john-paulo-moral-portfolio.zip`.
2. In VS Code: **File → Open Folder…** and pick the `john-paulo-moral-portfolio` folder.
3. Install the **Live Server** extension (by Ritwick Dey) from the Extensions panel.
4. Right-click `index.html` → **Open with Live Server**. The site opens in your browser and reloads every time you save.

You can also just double-click `index.html`, but Live Server is better: it reloads on save.

## Folder structure

```
john-paulo-moral-portfolio/
├── index.html              ← all the page content (text, links, projects)
├── css/style.css           ← colours, layout, animations
├── js/script.js            ← slider, project filter, stacking cards, 3D tilt
└── assets/
    ├── images/             ← your photos (hero cut-out, full body, portrait)
    └── projects/           ← screenshots of each project
        ├── *-cover.webp    ← single screen used in the featured slider
        └── *-screens.webp  ← all screens stacked, scrolled on hover
```

## Things to fill in

Search `index.html` (Ctrl+F) for these and replace them:

- `github.com/[USERNAME]` — your GitHub profile
- **Download CV** button — currently links to `#contact`; point it to your CV file (for example put `cv.pdf` in `assets/` and use `href="assets/cv.pdf" download`)
- The tool list in the scrolling strip (HTML, CSS, JavaScript, SQL…) — change it to the tools you actually use

## Change the colours

All theme colours are at the top of `css/style.css` in `:root`. Change `--accent` (main purple) and `--acs` (light purple), and update the matching `rgba(139, 92, 246, …)` values to your new colour.

## Add or edit a project

Each project is an `<article class="dcard …">` inside `<div class="deck">` in `index.html`.

- Copy one whole `<article>…</article>` block to add a project.
- `data-cat="sys"` puts it under **Systems**; `data-cat="web"` under **Websites**. Update the counts on the filter buttons.
- Put a tall screenshot strip in `assets/projects/` and update both `<img>` paths in the card. The `--sd` value on the main screenshot (for example `--sd: 9s`) is how long the hover scroll takes.

The featured slider near the top has 4 parts per project marked `data-slide="0"` to `data-slide="3"` (image, text, number and dot). Keep the numbers in step if you add a fifth.

## Put it online

- **Netlify:** drag the whole folder onto https://app.netlify.com/drop
- **Render:** create a *Static Site*, connect your GitHub repo, leave the build command empty and set the publish directory to `.`
- **GitHub Pages:** push the folder to a repo, then Settings → Pages → deploy from the main branch

## Notes

- The stacking-card effect turns on for screens at least 960 px wide and 720 px tall. Smaller screens show the cards one after another.
- Scroll-linked effects (cards rising in, the drifting "Selected work" text, the top progress bar) need a browser that supports CSS scroll-driven animations, such as Chrome or Edge. Other browsers simply show the content without those effects.
- If a visitor has "reduce motion" turned on, animations are switched off and everything is shown in its final place.
