# HongThai LeNguyen · Academic portfolio

Static website for GitHub Pages. Plain HTML, CSS and a little JavaScript. No build step, no framework, no dependencies.

## Structure

```text
Website/                      ← this folder is the root of the GitHub repository
├── index.html                Home: hero, about, research, publications, experience,
│                             education, skills, blog preview, contact
├── 404.html                  Not-found page (served by GitHub Pages)
├── assets/
│   ├── css/
│   │   ├── main.css          Design tokens (colours, fonts, spacing), base, layout, header
│   │   ├── components.css    Buttons, tags, cards, case studies, timeline, publications …
│   │   ├── blog.css          Blog index and article layout, code, equations, tables
│   │   ├── visuals.css       Animated SVG scenes and the showcase slider
│   │   ├── enhance.css       Kinetic type, spotlight cards, marquee, wet-lab scene
│   │   └── v6.css            Layered depth palette, programme cards, toolkit matrix, bench-to-model, figures D–G
│   ├── js/
│   │   ├── theme.js          Light/dark mode (loaded in <head>)
│   │   ├── main.js           Menu, scroll progress, active section, reveal, back-to-top
│   │   ├── interactions.js   Filters, search, workflow diagram, copy buttons, hero cells, slider
│   │   └── backgrounds.js    Animated section backgrounds (code, AI, data, wet lab, DNA) and section rail
│   ├── images/               og-image.png (social preview) and its SVG source
│   ├── icons/                favicon.svg, favicon-32.png, apple-touch-icon.png, mark.svg
│   └── diagrams/             scrna-workflow.svg, environment-to-nucleus.svg
├── blog/                     index.html + one HTML file per article
├── projects/                 index.html + one HTML file per project
├── publications/             index.html
├── robots.txt, sitemap.xml, .nojekyll
└── README.md
```

All internal links are relative, so the site also works when opened from disk (double-click `index.html`). Only `404.html` uses root-relative links, because GitHub Pages can serve it at any path.

## Editing content

Open the HTML file in any text editor (VS Code is recommended) and change the text between the tags.

| To change | Edit |
|---|---|
| Introduction, about, experience, skills, contact | `index.html` |
| A research project | `projects/<project>.html` and its summary card in `index.html` and `projects/index.html` |
| A publication | `publications/index.html` and the short list in `index.html` |
| Colours, fonts, spacing | Variables at the top of `assets/css/main.css` (light and dark blocks); surface layers at the top of `assets/css/v6.css` |

### Add a blog article

1. Copy `blog/single-cell-transcriptomics.html` to `blog/<new-slug>.html`.
2. Change `<title>`, the `description` and `og:` meta tags, the canonical URL, the heading, subtitle, date and reading time.
3. Replace the article body. Give every `<h2>` an `id` and list it in the table of contents (`<nav class="toc">`).
4. Add a row to the list in `blog/index.html` (copy an existing `<li class="post-row">`). Set `data-cat` to one or more of: `bioinformatics singlecell immunology infectious datascience workflows methods`.
5. Optionally replace one of the three cards in the Blog section of `index.html`.
6. Update the previous/next links in the neighbouring articles and add the URL to `sitemap.xml`.

Code blocks use `<pre data-lang="R"><code>…</code></pre>`. Colour is added with spans: `c` comment, `k` keyword, `s` string, `n` number, `f` function, `o` operator. Escape `<`, `>` and `&` as `&lt;`, `&gt;`, `&amp;`.

Equations use MathML (`<math display="block">…</math>`), which modern browsers render without any library.

### Animated scenes

The animated illustrations are inline SVG inside the HTML (search for `class="scene`). Their colours and motion live in `assets/css/visuals.css`. To change a slide's text, edit the `<div class="slide-copy">` block in `index.html`.

### Expandable cards and scrolling

Detail that most visitors skip sits in `<details>` elements that open on click: the programme cards ("Samples, omics and models"), the project list, the About blocks and the responsibilities under each job. On desktop the home page settles on each section's heading as you scroll (`scroll-snap-type: y proximity` in `assets/css/gallery.css`); the pause button in the header also turns this off.

### Add a project

Copy an existing file in `projects/`, update the facts sidebar and sections, then add a card to `projects/index.html` and a `<details class="case">` block to the Research section of `index.html`. The `data-domain` attribute (`mening`, `brain`, `preg`, `methods`) controls the filters. The three programme cards sit at the top of the Research section (`<article class="prog">`).

### Add a publication

Copy an `<li class="pub">` block in `publications/index.html`. Set `data-status` to `published` or `preprint` and `data-topic` to `tb`, `singlecell` and/or `plant`. Never label a preprint or a manuscript under review as published.

## Preview locally

```bash
cd Website
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

See `../Documentation/DEPLOYMENT_GUIDE.md`. In short: push the contents of this folder to a repository named `<github-username>.github.io` and enable GitHub Pages from the `main` branch, root folder.

Saving files on Google Drive does not publish them. The live site changes only when you push to GitHub.

## Fixing file names like `index (1).html`

If files are uploaded twice, browsers and Drive add " (1)" to the name and GitHub Pages then shows a 404.

- **Automatic:** `.github/workflows/fix-filenames.yml` runs on every push to `main`, renames such files, commits and pushes the fix. It needs **Settings → Actions → General → Workflow permissions → Read and write**.
- **By hand, Git Bash / macOS / Linux:** `bash scripts/fix-filenames.sh` (add `--check` to only report), then `git commit -m "Fix file names"` and `git push`.
- **By hand, PowerShell:** `powershell -ExecutionPolicy Bypass -File scripts\fix-filenames.ps1` (add `-Check` to only report), then commit and push.

## Animations

Motion is on by default. The pause/play button in the header lets a visitor switch animations off; the choice is remembered in the browser.
